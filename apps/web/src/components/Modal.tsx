import { useEffect, useId, useRef, type ReactNode } from 'react';
import styles from './Modal.module.css';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import { cx } from '../ui/cx';
import { useScrollLock } from '../ui/useScrollLock';

type Props = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  lang?: string;
};

/** Accessible dialog built on native <dialog>: focus trap, Esc to close, backdrop click to close. */
export function Modal({ open, onClose, title, children, className, lang }: Props) {
  const { lang: uiLang } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  // Unique per dialog: several dialogs are mounted at once, so a fixed id would label them all the same.
  const titleId = useId();
  // Where the current click started: only a press *and* release on the backdrop closes the dialog,
  // so selecting text in a field and releasing outside doesn't dismiss it.
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);
  useScrollLock(open);

  return (
    <dialog
      ref={ref}
      className={cx(styles.dialog, className)}
      aria-labelledby={titleId}
      lang={lang}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label={labels.close[uiLang]} lang={uiLang}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
