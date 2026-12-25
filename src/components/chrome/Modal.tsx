import { useEffect, useRef, type ReactNode } from 'react';
import { setScrollLocked } from '../../hooks/useLenisScroll';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  className: string;
  children: ReactNode;
}

/** Native dialog: focus trapping, focus return, inert background and Escape come from the browser. */
export function Modal({ open, onClose, label, className, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    setScrollLocked(true);
    return () => {
      dialog.close();
      setScrollLocked(false);
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The dialog has no padding, so a click on the element itself is a click on its backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
