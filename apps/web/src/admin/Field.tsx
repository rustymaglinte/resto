import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import styles from './admin.module.css';

interface Common {
  label: string;
  error?: string;
  hint?: string;
  /**
   * Announce the error to screen readers as it appears (default). Forms that move focus to the first
   * invalid field and show one summary message turn this off, so a failed save isn't a burst of alerts.
   */
  announce?: boolean;
}

/** Label, control and note/error, wired together for screen readers. */
function FieldShell({
  label,
  error,
  hint,
  announce = true,
  children,
}: Common & { children: (a11y: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? noteId : undefined })}
      {note && (
        <span id={noteId} className={error ? styles.error : styles.hint} role={error && announce ? 'alert' : undefined}>
          {note}
        </span>
      )}
    </div>
  );
}

/** Labelled input with an accessible error message. */
export function Field({ label, error, hint, announce, ...input }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return <FieldShell {...{ label, error, hint, announce }}>{(a11y) => <input {...a11y} {...input} />}</FieldShell>;
}

/** Labelled multi-line text box, same behaviour as Field. */
export function TextArea({ label, error, hint, announce, ...area }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <FieldShell {...{ label, error, hint, announce }}>{(a11y) => <textarea {...a11y} {...area} />}</FieldShell>;
}
