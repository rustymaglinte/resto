import { formatMenuPrice } from '@lutong-bahay/shared/money';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import { useMenuPrice } from '../ui/menuPrices';
import styles from './DishPrice.module.css';

/** "₱345", plus "Sold out today" when staff have marked the dish unavailable. Nothing until prices load. */
export function DishPrice({ dishId, className }: { dishId: string; className?: string }) {
  const price = useMenuPrice(dishId);
  const { lang } = useLang();
  if (!price) return null;
  return (
    <p className={`${styles.price} ${className ?? ''}`}>
      <span>{formatMenuPrice(price.priceCentavos)}</span>
      {!price.available && <span className={styles.soldOut}>{labels.soldOut[lang]}</span>}
    </p>
  );
}
