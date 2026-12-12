import { Link } from 'react-router';
import { categories } from '../data/categories';
import { useLang } from '../i18n/lang';
import { dishCount, labels } from '../i18n/labels';
import { Arrow } from '../components/Button';
import { DishPhoto } from '../components/DishPhoto';
import { MenuStatus } from '../components/MenuStatus';
import { useMenu } from '../ui/menu';
import { usePageTitle } from '../ui/usePageTitle';
import styles from './Menu.module.css';

/** /menu — pick a category. */
export function MenuPage() {
  const { lang } = useLang();
  usePageTitle('Menu');
  const { dishesIn, status } = useMenu();
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>{labels.menuTitle[lang]}</h1>
        <p>{labels.menuIntro[lang]}</p>
      </header>

      <MenuStatus />
      <ul className={styles.tiles}>
        {categories.map((c) => {
          const items = dishesIn(c.id);
          const cover = items.find((d) => d.signature) ?? items[0];
          return (
            <li key={c.id}>
              <Link to={`/menu/${c.id}`} className={styles.tile}>
                <div className={styles.tileMedia}>{cover && <DishPhoto dish={cover} decorative />}</div>
                <h2 className={styles.tileName}>{c.name[lang]}</h2>
                <span className={styles.tileMeta}>
                  {status === 'ready' ? dishCount(lang, items.length) : ''}
                  <Arrow />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
