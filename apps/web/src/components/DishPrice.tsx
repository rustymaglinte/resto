import { formatMenuPrice } from '@lutong-bahay/shared/money';
import type { Dish } from '../data/dishes';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import styles from './DishPrice.module.css';

/** "₱345", plus "Sold out today" when staff have marked the dish unavailable. */
export function DishPrice({ dish, className }: { dish: Dish; className?: string }) {
  const { lang } = useLang();
  return (
    <p className={`${styles.price} ${className ?? ''}`}>
      <span>{formatMenuPrice(dish.priceCentavos)}</span>
      {!dish.available && <span className={styles.soldOut}>{labels.soldOut[lang]}</span>}
    </p>
  );
}
