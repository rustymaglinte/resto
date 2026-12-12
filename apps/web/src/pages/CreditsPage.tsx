import type { ReactNode } from 'react';
import { photoCredits, type PhotoCredit } from '../data/photoCredits';
import { labels } from '../i18n/labels';
import { useLang } from '../i18n/lang';
import { useMenu } from '../ui/menu';
import { usePageTitle } from '../ui/usePageTitle';
import menu from './Menu.module.css';
import styles from './CreditsPage.module.css';

const thumbs = import.meta.glob<string>('../assets/images/thumbs/*.webp', { eager: true, import: 'default' });
const thumbFor = (photo: string) => thumbs[`../assets/images/thumbs/${photo}.webp`];

/** Link when the URL passed the allowlist in photoCredits.ts, plain text otherwise. */
const MaybeLink = ({ href, rel, children }: { href: string; rel?: string; children: ReactNode }) =>
  href ? (
    <a href={href} target="_blank" rel={rel ? `noreferrer ${rel}` : 'noreferrer'}>
      {children}
    </a>
  ) : (
    <>{children}</>
  );

/** /credits — attribution for Creative Commons photos. */
export function CreditsPage() {
  const { lang } = useLang();
  usePageTitle('Photo Credits');
  const { dishes } = useMenu();
  // Every credited photo is listed, whether or not the menu has loaded (the licenses require it);
  // the dish name comes from the menu when available, else from the photo's id.
  const nameFor = (credit: PhotoCredit) =>
    dishes.find((d) => d.photo === credit.id)?.name ?? credit.id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const rows = photoCredits.map((credit) => ({ credit, dish: { name: nameFor(credit) } }));

  return (
    <div className={`container ${menu.page}`}>
      <header className={menu.header}>
        <h1 className={menu.title}>{labels.creditsTitle[lang]}</h1>
        <p>{labels.creditsIntro[lang]}</p>
        <p>{labels.creditsChanges[lang]}</p>
      </header>
      <ul className={styles.list}>
        {rows.map(({ credit, dish }) => {
          const thumb = thumbFor(credit.id);
          return (
            <li key={credit.id} className={styles.item}>
              {thumb && <img src={thumb} alt="" width={96} height={88} loading="lazy" />}
              <div>
                <p className={styles.name}>{dish.name}</p>
                <p>
                  {labels.photoBy[lang]} {credit.author} ·{' '}
                  <MaybeLink href={credit.licenseUrl} rel="license">
                    {credit.license}
                  </MaybeLink>{' '}
                  ·{' '}
                  <MaybeLink href={credit.pageUrl}>{credit.file.replace(/^File:/, '')}</MaybeLink>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
