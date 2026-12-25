import { ArrowLeftRight, ArrowUpDown } from 'lucide-react';
import { useReducer, useRef, useState, type MouseEvent } from 'react';
import { ThemeScope, useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../themes/registry';
import type { ThemeId } from '../../themes/types';
import { ThemeSelect } from '../controls/ThemeSelect';
import { ToggleSwitch } from '../controls/ToggleSwitch';
import { KineticHeading } from '../motion/KineticHeading';
import { ThemeButton } from '../motion/ThemeButton';
import { INITIAL_PANEL, panelReducer } from '../xray/panel';
import { SplitDivider, splitAt } from '../xray/SplitDivider';
import { XRaySpecimen } from '../xray/XRaySpecimen';

interface Sides {
  /** Side A wears whatever the page wears. */
  follow: boolean;
  /** Used while side A does not follow the page. */
  left: ThemeId;
  /** Null until someone chooses, which leaves it to the left theme to name its opposite. */
  right: ThemeId | null;
}

/** Zone 3: one panel drawn twice, a theme on each side of a divider that uncovers either. */
export function ThemeXRaySection() {
  const { theme: pageTheme } = useTheme();
  const [sides, setSides] = useState<Sides>({ follow: true, left: pageTheme.id, right: null });
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [panel, dispatch] = useReducer(panelReducer, INITIAL_PANEL);
  const frameRef = useRef<HTMLDivElement>(null);

  const left = getTheme(sides.follow ? pageTheme.id : sides.left);
  // The page can move onto the theme that side B holds. Side B then steps aside until it moves on.
  const right = getTheme(sides.right !== null && sides.right !== left.id ? sides.right : left.contrastWith);

  const swap = () => setSides({ follow: false, left: right.id, right: left.id });
  const chooseLeft = (id: ThemeId) => {
    if (id === right.id) swap();
    else setSides({ follow: false, left: id, right: right.id });
  };
  const chooseRight = (id: ThemeId) => {
    if (id === left.id) swap();
    else setSides({ ...sides, right: id });
  };

  const jump = ({ target, clientX }: MouseEvent) => {
    if (!frameRef.current || (target instanceof Element && target.closest('button, [role="slider"]'))) return;
    setSplit(splitAt(clientX, frameRef.current));
  };

  const share = Math.round(split);

  return (
    <section id="xray" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
      <div data-scroll-anchor className="reading-pane rule-t grid items-end gap-x-10 gap-y-4 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="meta text-ink">03 / Theme X-Ray</p>
          <KineticHeading as="h2" text="One panel, two themes" className="title-lg mt-4" />
        </div>
        <p className="max-w-[55ch] lg:col-span-5">
          The same climate panel is drawn twice, once in each theme. Drag the divider to uncover either one, and use the
          controls on both sides. They share one state.
        </p>
      </div>

      <div className="reading-pane xray-tools mt-10 md:mt-14">
        <ThemeSelect label="A, left side" value={left.id} onChange={chooseLeft} />
        <ThemeButton variant="secondary" className="xray-swap" onClick={swap}>
          <span className="flex items-center gap-2 max-sm:sr-only">
            Swap A <span className="sr-only">and</span>
            <ArrowLeftRight size={16} strokeWidth={2.5} aria-hidden="true" /> B
          </span>
          <ArrowUpDown size={18} strokeWidth={2.25} aria-hidden="true" className="sm:hidden" />
        </ThemeButton>
        <ThemeSelect label="B, right side" value={right.id} onChange={chooseRight} />
      </div>

      <div ref={frameRef} data-scroll-anchor data-dragging={dragging} className="xray min-h-[420px]" onClick={jump}>
        <ThemeScope
          themeId={left.id}
          role="group"
          aria-label={`Climate panel in ${left.name}`}
          className="xray-layer"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <XRaySpecimen side="A" panel={panel} dispatch={dispatch} />
        </ThemeScope>
        <ThemeScope
          themeId={right.id}
          aria-hidden="true"
          className="xray-layer"
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          // A press works these controls without focusing them. Focus must not enter a hidden layer.
          onMouseDown={(event) => event.preventDefault()}
        >
          <XRaySpecimen side="B" panel={panel} dispatch={dispatch} />
        </ThemeScope>
        <SplitDivider
          frameRef={frameRef}
          value={split}
          valueText={`${share}% ${left.name}, ${100 - share}% ${right.name}`}
          onChange={setSplit}
          onDragChange={setDragging}
        />
      </div>

      <div className="reading-pane mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <div className="w-full max-w-md">
          <ToggleSwitch
            label="Side A follows the page"
            hint="Turn this off to hold a theme while you browse."
            checked={sides.follow}
            onChange={(follow) => setSides({ follow, left: left.id, right: right.id })}
          />
        </div>
        <p className="flex items-baseline gap-4 max-sm:ms-auto">
          <span className="meta max-sm:hidden">Drag, click or use the arrow keys</span>
          <output className="figure tabular text-xl whitespace-nowrap">
            {share}% / {100 - share}%
          </output>
        </p>
      </div>
    </section>
  );
}
