import { dishes } from '../data/dishes';
import { photoCredits } from '../data/photoCredits';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import { usePageTitle } from '../ui/usePageTitle';
import menu from './Menu.module.css';
import styles from './CreditsPage.module.css';

/** /credits — attribution for Creative Commons photos. */
export function CreditsPage() {
  const { lang } = useLang();
  usePageTitle('Photo Credits');
  const rows = photoCredits
    .map((c) => ({ credit: c, dish: dishes.find((d) => (d.photo ?? d.id) === c.id) }))
    .filter((r) => r.dish);

  return (
    <div className={`container ${menu.page}`}>
      <header className={menu.header}>
        <h1 className={menu.title}>{labels.creditsTitle[lang]}</h1>
        <p>{labels.creditsIntro[lang]}</p>
        <p>{labels.creditsChanges[lang]}</p>
      </header>
      <ul className={styles.list}>
        {rows.map(({ credit, dish }) => (
          <li key={credit.id} className={styles.item}>
            {dish!.image && <img src={dish!.image} alt="" width={96} height={88} loading="lazy" />}
            <div>
              <p className={styles.name}>{dish!.name}</p>
              <p>
                {labels.photoBy[lang]} {credit.author} ·{' '}
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer license">
                  {credit.license}
                </a>{' '}
                ·{' '}
                <a href={credit.pageUrl} target="_blank" rel="noreferrer">
                  {credit.file.replace(/^File:/, '')}
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
