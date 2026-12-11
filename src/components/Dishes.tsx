import { Link } from 'react-router';
import { signatureDishes, type Dish } from '../data/dishes';
import { getCategory } from '../data/categories';
import { dishesIntro } from '../data/content';
import { useReveal } from '../hooks/useReveal';
import { labels, moreOnDishName, useLang } from '../i18n/LanguageContext';
import { Arrow, ArrowButton } from './Button';
import { DishPhoto } from './DishPhoto';
import buttonStyles from './Button.module.css';
import panel from './Panel.module.css';
import styles from './Dishes.module.css';

function DishRow({ dish, flip, onMore }: { dish: Dish; flip: boolean; onMore: (d: Dish) => void }) {
  const ref = useReveal<HTMLLIElement>();
  const { lang } = useLang();
  const copy = dish.copy[lang];
  const category = getCategory(dish.category);
  return (
    <li ref={ref} className={['reveal', styles.row, flip && styles.flip].filter(Boolean).join(' ')}>
      <div className={styles.media}>
        <DishPhoto dish={dish} />
      </div>
      <div className={styles.text} lang={lang}>
        {category && (
          <Link to={`/menu/${category.id}`} className={styles.category}>
            {category.name[lang]}
          </Link>
        )}
        <h3 className={styles.name}>{dish.name}</h3>
        <p className={styles.summary}>{copy.summary}</p>
        <ArrowButton onClick={() => onMore(dish)} aria-haspopup="dialog" aria-label={moreOnDishName(lang, dish.name)}>
          {labels.moreOnDish[lang]}
        </ArrowButton>
      </div>
    </li>
  );
}

/** Home page: the signature (most popular) dish of each menu category. */
export function Dishes({ onMore }: { onMore: (d: Dish) => void }) {
  const { lang } = useLang();
  const intro = dishesIntro[lang];
  return (
    <section id="menu" className={`container ${styles.section}`} aria-labelledby="dishes-title">
      <div className={styles.intro} lang={lang}>
        <h2 id="dishes-title" className={`${panel.heading} ${styles.introHeading}`}>
          {intro.heading}
        </h2>
        <p>{intro.body}</p>
      </div>
      <ul className={styles.list}>
        {signatureDishes.map((d, i) => (
          <DishRow key={d.id} dish={d} flip={i % 2 === 1} onMore={onMore} />
        ))}
      </ul>
      <div className={styles.more}>
        <Link to="/menu" className={`${buttonStyles.button} ${buttonStyles.lg}`} lang={lang}>
          {labels.seeFullMenu[lang]}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
