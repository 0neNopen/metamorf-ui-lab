import { THEME_GROUPS, THEMES } from './registry';
import type { ThemeCategory, ThemeDefinition } from './types';

export interface ThemeMatch {
  theme: ThemeDefinition;
  score: number;
  /** The field that matched best, shown so a hit on a trait explains itself. */
  matched: string | null;
}

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Subsequence match. Runs and word starts score higher, and a match spread too thinly across the
 * text counts as none. Returns 0 when the term does not match.
 */
function scoreTerm(term: string, text: string): number {
  let best = 0;
  for (let start = text.indexOf(term[0]); start !== -1; start = text.indexOf(term[0], start + 1)) {
    let score = 0;
    let cursor = start;
    let previous = start - 1;
    let complete = true;
    for (const char of term) {
      const found = text.indexOf(char, cursor);
      if (found === -1) {
        complete = false;
        break;
      }
      const startsWord = found === 0 || !/[a-z0-9]/.test(text[found - 1]);
      score += 1 + (found === previous + 1 ? 2 : 0) + (startsWord ? 2 : 0);
      previous = found;
      cursor = found + 1;
    }
    const span = previous - start + 1;
    if (complete && span <= term.length * 2 + 1) best = Math.max(best, score / span);
  }
  return best;
}

function matchTheme(theme: ThemeDefinition, terms: readonly string[]): ThemeMatch | null {
  const fields: readonly (readonly [text: string, weight: number])[] = [
    [theme.name, 3],
    [theme.shortName, 3],
    [theme.id, 2],
    [theme.category, 2],
    [theme.era, 2],
    [theme.surfaceParadigm, 1.5],
    [theme.motionPersonality, 1.5],
    ...theme.traits.map((trait) => [trait, 2] as const),
  ];

  let total = 0;
  let matched: string | null = null;
  let matchedScore = 0;
  for (const term of terms) {
    let best = 0;
    for (const [text, weight] of fields) {
      const score = scoreTerm(term, normalize(text)) * weight;
      if (score > best) best = score;
      if (score > matchedScore) {
        matchedScore = score;
        matched = text;
      }
    }
    if (best === 0) return null;
    total += best;
  }
  return { theme, score: total, matched };
}

/** Fuzzy search over name, category, era and visual traits. Every word in the query has to match something. */
export function searchThemes(query: string): ThemeMatch[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return THEMES.map((theme) => ({ theme, score: 0, matched: null }));
  return THEMES.map((theme) => matchTheme(theme, terms))
    .filter((match) => match !== null)
    .sort((a, b) => b.score - a.score);
}

export interface ThemeMatchGroup {
  category: ThemeCategory;
  matches: ThemeMatch[];
}

/** The same search by category. The category holding the best match leads, so the first row is the best answer. */
export function searchByCategory(query: string): ThemeMatchGroup[] {
  const found = searchThemes(query);
  return THEME_GROUPS.map(({ category }) => ({
    category,
    matches: found.filter(({ theme }) => theme.category === category),
  }))
    .filter(({ matches }) => matches.length > 0)
    .sort((a, b) => b.matches[0].score - a.matches[0].score);
}

/** The line under a theme's name: what the search hit, or its era when the row already shows that. */
export function describeMatch({ theme, matched }: ThemeMatch): string {
  const evident = matched === null || matched === theme.name || matched === theme.category;
  return evident ? theme.era : `Matches “${matched}”`;
}
