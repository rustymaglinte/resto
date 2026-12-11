import type { Dish } from '../data/dishes';
import { labels, useLang } from '../i18n/LanguageContext';
import styles from './DishPhoto.module.css';

/** decorative: the photo sits inside a link/card that is already named, so screen readers skip it. */
type Props = { dish: Dish; className?: string; eager?: boolean; decorative?: boolean };

/** Dish photo at the design's 355:325 ratio, with a styled placeholder until a photo is added. */
export function DishPhoto({ dish, className, eager, decorative }: Props) {
  const { lang } = useLang();
  if (!dish.image) {
    return (
      <div
        className={[styles.placeholder, className].filter(Boolean).join(' ')}
        {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': dish.name })}
      >
        <span className={styles.phName}>{dish.name}</span>
        <span className={styles.phNote}>{labels.photoComingSoon[lang]}</span>
      </div>
    );
  }
  return (
    <img
      className={[styles.photo, className].filter(Boolean).join(' ')}
      src={dish.image}
      alt={decorative ? '' : dish.copy[lang].alt}
      width={355}
      height={325}
      loading={eager ? undefined : 'lazy'}
      decoding="async"
    />
  );
}
