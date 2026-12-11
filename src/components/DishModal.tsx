import type { Dish } from '../data/dishes';
import { Button } from './Button';
import { Modal } from './Modal';
import { DishPhoto } from './DishPhoto';
import { labels, useLang } from '../i18n/LanguageContext';
import styles from './DishModal.module.css';

type Props = { dish: Dish | null; onClose: () => void; onReserve: () => void };

export function DishModal({ dish, onClose, onReserve }: Props) {
  const { lang } = useLang();
  const copy = dish?.copy[lang];
  return (
    <Modal open={!!dish} onClose={onClose} lang={lang} title={<span className={styles.name}>{dish?.name}</span>}>
      {dish && copy && (
        <div className={styles.body}>
          <figure className={styles.hero}>
            <DishPhoto dish={dish} eager />
          </figure>
          <p>{copy.summary}</p>
          {copy.story.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h3 className={styles.sub}>{labels.keyIngredients[lang]}</h3>
          <ul className={styles.tags}>
            {copy.ingredients.map((i) => (
              <li key={i}>{i}</li>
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
