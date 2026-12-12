import type { Dish } from '../data/dishes';
import { Button } from './Button';
import { Modal } from './Modal';
import { DishPhoto } from './DishPhoto';
import { DishPrice } from './DishPrice';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import styles from './DishModal.module.css';

type Props = { dish: Dish | null; onClose: () => void; onReserve: () => void };

export function DishModal({ dish, onClose, onReserve }: Props) {
  const { lang } = useLang();
  const copy = dish?.copy[lang];
  return (
    <Modal open={!!dish} onClose={onClose} title={<span className={styles.name}>{dish?.name}</span>}>
      {dish && copy && (
        <div className={styles.body}>
          <figure className={styles.hero}>
            <DishPhoto dish={dish} eager />
          </figure>
          <DishPrice dishId={dish.id} />
          <p>{copy.summary}</p>
          {copy.story.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
          <h3 className={styles.sub}>{labels.keyIngredients[lang]}</h3>
          <ul className={styles.tags}>
            {copy.ingredients.map((text, idx) => (
              <li key={idx}>{text}</li>
            ))}
          </ul>
          <h3 className={styles.sub}>{labels.bestWith[lang]}</h3>
          <p>{copy.pairsWith}</p>
          <div className={styles.actions}>
            <Button solid onClick={onReserve}>
              {labels.reserveTable[lang]}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
