import { Link, NavLink, useParams } from 'react-router';
import { categories, getCategory } from '../data/categories';
import type { Dish } from '../data/dishes';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import { Arrow, ArrowButton } from '../components/Button';
import { DishPhoto } from '../components/DishPhoto';
import { MenuStatus } from '../components/MenuStatus';
import { useMenu } from '../ui/menu';
import { DishPrice } from '../components/DishPrice';
import { useUI } from '../ui/UIContext';
import { usePageTitle } from '../ui/usePageTitle';
import styles from './Menu.module.css';
import { NotFoundPage } from './NotFoundPage';

function DishCard({ dish }: { dish: Dish }) {
  const { lang } = useLang();
  const { openDish } = useUI();
  return (
    <li className={styles.card}>
      <div className={styles.cardMedia}>
        {dish.signature && <span className={styles.badge}>{labels.signature[lang]}</span>}
        <DishPhoto dish={dish} />
      </div>
      <h2 className={styles.cardName}>{dish.name}</h2>
      <DishPrice dish={dish} />
      <p className={styles.cardSummary}>{dish.copy[lang].summary}</p>
      <div className={styles.cardMore}>
        <ArrowButton onClick={() => openDish(dish)} aria-haspopup="dialog">
          {labels.moreOnDish[lang]}
          <span className="visually-hidden">: {dish.name}</span>
        </ArrowButton>
      </div>
    </li>
  );
}

/** /menu/:category — the dishes of one category, with tabs to switch category. */
export function CategoryPage() {
  const { category: slug } = useParams();
  const { lang } = useLang();
  const category = getCategory(slug);
  const { dishesIn, status } = useMenu();
  usePageTitle(category ? `${category.name.en} Menu` : 'Page not found');

  if (!category) return <NotFoundPage />;

  // Signature dish first, then the rest in menu order.
  const items = [...dishesIn(category.id)].sort((a, b) => Number(b.signature) - Number(a.signature));

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <Link to="/menu" className={styles.crumb}>
          <Arrow />
          {labels.allCategories[lang]}
        </Link>
        <h1 className={`${styles.title} ${styles.scriptTitle}`}>{category.name[lang]}</h1>
        <p>{category.intro[lang]}</p>
      </header>

      <nav className={styles.tabs} aria-label={labels.categoriesNav[lang]}>
        <ul className={styles.tabList}>
          {categories.map((c) => (
            <li key={c.id}>
              <NavLink to={`/menu/${c.id}`} className={styles.tab}>
                {c.name[lang]}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <MenuStatus />
      {status === 'ready' && items.length === 0 && <p className={styles.empty}>{labels.noDishesYet[lang]}</p>}
      <ul className={styles.grid}>
        {items.map((d) => (
          <DishCard key={d.id} dish={d} />
        ))}
      </ul>
    </div>
  );
}
