import { Check, CircleAlert, Eye, EyeOff } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  DEFAULT_SETTINGS,
  DENSITIES,
  useStudioSettings,
  type Density,
} from '../../context/StudioSettingsContext';
import { ACCESS, type StressProps } from '../../data/stress';
import { RangeSlider } from '../controls/RangeSlider';
import { SegmentedControl } from '../controls/SegmentedControl';
import { TabList, TabPanel } from '../controls/Tabs';
import { ToggleSwitch } from '../controls/ToggleSwitch';
import { ThemeButton } from '../motion/ThemeButton';
import { ThemeCard } from '../motion/ThemeCard';

const TABS = [
  { id: 'signin', label: 'Sign in' },
  { id: 'preferences', label: 'Preferences' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const DENSITY_LABELS: Record<Density, string> = { compact: 'Compact', regular: 'Regular', airy: 'Airy' };

export function AuthControlWidget({ stressMode }: StressProps) {
  const [tab, setTab] = useState<TabId>('signin');
  const group = useId();

  return (
    <ThemeCard index="B" title="Access panel" note="Stays on this page" className="lg:col-span-5">
      <TabList group={group} label="Access panel" tabs={TABS} value={tab} onChange={setTab} className="w-full" />
      <TabPanel group={group} id="signin" open={tab === 'signin'} className="flex flex-1 flex-col pt-6">
        <SignInForm stressMode={stressMode} />
      </TabPanel>
      <TabPanel group={group} id="preferences" open={tab === 'preferences'} className="flex flex-1 flex-col pt-6">
        <PreferencesForm />
      </TabPanel>
    </ThemeCard>
  );
}

/* ------------------------------------------------------------------- Sign in */

type FieldState = 'idle' | 'valid' | 'error';

function emailProblem(value: string): string | null {
  if (value === '') return 'Enter an email address.';
  if (!value.includes('@')) return 'An email address needs an @ sign.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Finish the domain, for example studio.ch.';
  return null;
}

function passphraseProblem(value: string): string | null {
  if (value === '') return 'Enter a passphrase.';
  if (value.length < 10) return `Add ${10 - value.length} more, 10 characters minimum.`;
  if (!/\p{Lu}/u.test(value)) return 'Add a capital letter.';
  if (!/\p{N}/u.test(value)) return 'Add a number.';
  return null;
}

/** Praise early, complain late: a field turns valid as you type but only turns red once left. */
const fieldState = (problem: string | null, visited: boolean): FieldState =>
  problem === null ? 'valid' : visited ? 'error' : 'idle';

interface TextFieldProps {
  label: string;
  type: 'email' | 'password' | 'text';
  value: string;
  problem: string | null;
  visited: boolean;
  idleNote: string;
  validNote: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onLeave: () => void;
  trailing?: ReactNode;
}

function TextField({
  label,
  type,
  value,
  problem,
  visited,
  idleNote,
  validNote,
  inputRef,
  onChange,
  onLeave,
  trailing,
}: TextFieldProps) {
  const id = useId();
  const state = fieldState(problem, visited);
  const note = state === 'error' ? problem : state === 'valid' ? validNote : idleNote;

  return (
    <div className="field" data-state={state}>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] leading-snug font-semibold">
        {label}
      </label>
      <div className="field-box">
        <input
          ref={inputRef}
          id={id}
          type={type}
          className="field-input"
          // This form signs in to nothing, so password managers should not offer to save it.
          autoComplete={type === 'email' ? 'off' : 'new-password'}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={state === 'error'}
          aria-describedby={`${id}-note`}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          onBlur={onLeave}
        />
        {trailing}
      </div>
      <p id={`${id}-note`} className="mt-1.5 flex min-h-5 items-center gap-1.5 text-[0.8125rem] leading-5">
        {state !== 'idle' && (
          <span className="state-mark" data-state={state}>
            {state === 'error' ? (
              <CircleAlert size={15} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <Check size={15} strokeWidth={3} aria-hidden="true" />
            )}
          </span>
        )}
        <span className={state === 'idle' ? 'text-soft' : ''} aria-live="polite">
          {note}
        </span>
      </p>
    </div>
  );
}

function SignInForm({ stressMode }: StressProps) {
  const invalid = stressMode === 'error-storm';
  const long = stressMode === 'long-copy';
  const [email, setEmail] = useState(ACCESS[stressMode].email);
  const [passphrase, setPassphrase] = useState(ACCESS[stressMode].passphrase);
  const [visited, setVisited] = useState({ email: invalid, passphrase: invalid });
  const [revealed, setRevealed] = useState(false);
  const [remember, setRemember] = useState(true);
  const [phase, setPhase] = useState<'editing' | 'checking' | 'done'>('editing');

  const emailRef = useRef<HTMLInputElement>(null);
  const passphraseRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const problems = { email: emailProblem(email), passphrase: passphraseProblem(passphrase) };

  useEffect(() => {
    if (phase === 'done') resultRef.current?.focus();
    if (phase !== 'checking') return;
    const timer = window.setTimeout(() => setPhase('done'), 900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (phase === 'checking') return;
    setVisited({ email: true, passphrase: true });
    if (problems.email) emailRef.current?.focus();
    else if (problems.passphrase) passphraseRef.current?.focus();
    else setPhase('checking');
  };

  const signOut = () => {
    setPhase('editing');
    setPassphrase('');
    setVisited({ email: false, passphrase: false });
    if (!remember) setEmail('');
  };

  if (phase === 'done') {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="flex flex-1 flex-col items-start outline-none">
        <span className="well grid size-14 place-items-center">
          <Check size={26} strokeWidth={2.75} aria-hidden="true" />
        </span>
        <p className="title mt-5">Signed in</p>
        <p className="mt-2 max-w-[36ch] text-[0.9375rem] break-words">
          Welcome to the studio, <strong className="font-semibold break-all">{email}</strong>.
        </p>
        <p className="mt-2 text-[0.9375rem] text-soft">
          {remember ? 'Your address will still be here after you sign out.' : 'Signing out clears your address.'}
        </p>
        <ThemeButton variant="secondary" className="mt-6" onClick={signOut}>
          Sign out
        </ThemeButton>
      </div>
    );
  }

  return (
    <form noValidate className="flex flex-1 flex-col gap-3" onSubmit={onSubmit}>
      {invalid && (problems.email || problems.passphrase) && (
        <p className="stress-alert" role="alert">Sign-in failed. Correct the marked fields and try again.</p>
      )}
      {stressMode === 'dense-data' && (
        <dl className="well meta flex flex-wrap justify-between gap-3 p-3">
          <div><dt>Archive</dt><dd>DE-01842</dd></div>
          <div><dt>Members</dt><dd>12,487</dd></div>
          <div><dt>Sessions</dt><dd>1,908</dd></div>
        </dl>
      )}
      <TextField
        label={long ? 'E-Mail-Adresse der Ausstellungskoordinationsstelle' : 'Email'}
        type="email"
        value={email}
        problem={problems.email}
        visited={visited.email}
        idleNote="Any address works. Nothing is sent."
        validNote={long ? `Valid address format for ${email}` : 'Address looks right.'}
        inputRef={emailRef}
        onChange={setEmail}
        onLeave={() => email !== '' && setVisited((current) => ({ ...current, email: true }))}
      />
      <TextField
        label={long ? 'Passphrase für die Zugriffsberechtigungsverwaltung' : 'Passphrase'}
        type={revealed ? 'text' : 'password'}
        value={passphrase}
        problem={problems.passphrase}
        visited={visited.passphrase}
        idleNote="10 characters, one capital, one number."
        validNote="Strong enough."
        inputRef={passphraseRef}
        onChange={setPassphrase}
        onLeave={() => passphrase !== '' && setVisited((current) => ({ ...current, passphrase: true }))}
        trailing={
          <button
            type="button"
            className="grid size-11 flex-none place-items-center text-soft"
            aria-label={revealed ? 'Hide passphrase' : 'Show passphrase'}
            aria-pressed={revealed}
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        }
      />
      <div className="rule-t mt-1 pt-2">
        <ToggleSwitch
          label="Remember address"
          hint="Keeps the email field filled after sign-out."
          checked={remember}
          onChange={setRemember}
        />
      </div>
      <ThemeButton type="submit" className="mt-auto w-full min-h-12!" aria-busy={phase === 'checking'}>
        {phase === 'checking' ? 'Checking' : 'Sign in'}
      </ThemeButton>
    </form>
  );
}

/* --------------------------------------------------------------- Preferences */

/** Every control here acts on the page immediately and is kept in localStorage. */
function PreferencesForm() {
  const { settings, updateSettings } = useStudioSettings();
  const isDefault = Object.entries(DEFAULT_SETTINGS).every(
    ([key, value]) => settings[key as keyof typeof settings] === value,
  );

  return (
    <div className="flex flex-1 flex-col gap-3">
      <ToggleSwitch
        label="Background texture"
        hint="Grid, grain or scanlines behind the page."
        checked={settings.texture}
        onChange={(texture) => updateSettings({ texture })}
      />
      <ToggleSwitch
        label="Pointer parallax"
        hint="The sculpture turns toward your cursor."
        checked={settings.parallax}
        onChange={(parallax) => updateSettings({ parallax })}
      />
      <ToggleSwitch
        label="Interface sound"
        hint="Quiet clicks, made by your browser."
        checked={settings.sound}
        onChange={(sound) => updateSettings({ sound })}
      />

      <div className="rule-t pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[0.9375rem] leading-snug font-semibold">Sculpture speed</span>
          <output className="meta">{settings.rotation}%</output>
        </div>
        <RangeSlider
          label="Sculpture speed"
          min={0}
          max={200}
          step={10}
          value={settings.rotation}
          valueText={`${settings.rotation} percent`}
          onChange={(rotation) => updateSettings({ rotation })}
        />
      </div>

      <div>
        <span className="mb-2 block text-[0.9375rem] leading-snug font-semibold">Card density</span>
        <SegmentedControl
          label="Card density"
          className="w-full"
          options={DENSITIES.map((density) => ({ value: density, label: DENSITY_LABELS[density] }))}
          value={settings.density}
          onChange={(density) => updateSettings({ density })}
        />
      </div>

      <ThemeButton
        variant="secondary"
        className="mt-auto w-full"
        disabled={isDefault}
        onClick={() => updateSettings(DEFAULT_SETTINGS)}
      >
        {isDefault ? 'All defaults' : 'Restore defaults'}
      </ThemeButton>
    </div>
  );
}
