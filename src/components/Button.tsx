import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';
import styles from './Button.module.css';
import { cx } from '../ui/cx';

type Variant = { size?: 'md' | 'lg'; solid?: boolean };

const cls = ({ size = 'md', solid }: Variant, extra?: string) =>
  cx(styles.button, styles[size], solid && styles.solid, extra);

export function Button({ size, solid, className, ...rest }: Variant & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cls({ size, solid }, className)} {...rest} />;
}

export function ButtonLink({ size, solid, className, ...rest }: Variant & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cls({ size, solid }, className)} {...rest} />;
}

export function Arrow() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <path d="M1 7h19M14 1l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowButton({ children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={styles.arrowLink} {...rest}>
      <span>{children}</span>
      <Arrow />
    </button>
  );
}
