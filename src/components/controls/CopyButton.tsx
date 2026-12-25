import { Check, Copy, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText } from '../../lib/clipboard';
import { ThemeButton } from '../motion/ThemeButton';

type CopyState = 'ready' | 'copied' | 'failed';

interface CopyButtonProps {
  /** Read at the moment of the click. */
  text: () => string;
  label: string;
  copied: string;
  failed: string;
  icon?: LucideIcon;
  className?: string;
}

/** Copies in one click and says so in its own label, which is announced as well. */
export function CopyButton({ text, label, copied, failed, icon = Copy, className = '' }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('ready');

  useEffect(() => {
    if (state === 'ready') return;
    const timer = window.setTimeout(() => setState('ready'), 2400);
    return () => window.clearTimeout(timer);
  }, [state]);

  const Icon = { ready: icon, copied: Check, failed: TriangleAlert }[state];

  return (
    <ThemeButton
      className={`min-h-12! w-full ${className}`}
      onClick={async () => setState((await copyText(text())) ? 'copied' : 'failed')}
    >
      <Icon size={17} strokeWidth={2.5} aria-hidden="true" />
      <span aria-live="polite">{{ ready: label, copied, failed }[state]}</span>
    </ThemeButton>
  );
}
