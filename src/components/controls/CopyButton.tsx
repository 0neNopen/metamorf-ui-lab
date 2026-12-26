import { Check, Copy, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText } from '../../lib/clipboard';
import { ThemeButton } from '../motion/ThemeButton';

interface CopyButtonProps {
  /** Read at the moment of the click. */
  text: () => string;
  /** Names what is being copied. Once it changes, an earlier "copied" is no longer true and is dropped. */
  subject: string;
  label: string;
  copied: string;
  failed: string;
  icon?: LucideIcon;
  className?: string;
  variant?: 'primary' | 'secondary';
}

/** Copies in one click and says so in its own label, which is announced as well. */
export function CopyButton({ text, subject, label, copied, failed, icon = Copy, className = '', variant }: CopyButtonProps) {
  const [result, setResult] = useState<{ subject: string; state: 'copied' | 'failed' } | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(null), 2400);
    return () => window.clearTimeout(timer);
  }, [result]);

  const state = result?.subject === subject ? result.state : 'ready';
  const Icon = { ready: icon, copied: Check, failed: TriangleAlert }[state];

  return (
    <ThemeButton
      variant={variant}
      className={`min-h-12! w-full ${className}`}
      onClick={async () => setResult({ subject, state: (await copyText(text())) ? 'copied' : 'failed' })}
    >
      <Icon size={17} strokeWidth={2.5} aria-hidden="true" />
      <span aria-live="polite">{{ ready: label, copied, failed }[state]}</span>
    </ThemeButton>
  );
}
