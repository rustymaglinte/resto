import { Link } from 'react-router';
import { labels, useLang } from '../i18n/LanguageContext';
import { usePageTitle } from '../ui/usePageTitle';
import buttonStyles from '../components/Button.module.css';
import menu from './Menu.module.css';

/** Shown for unknown URLs (including unknown menu categories). */
export function NotFoundPage() {
  const { lang } = useLang();
  usePageTitle('Page not found');
  return (
    <div className={`container ${menu.page}`} lang={lang}>
      {/* React 19 hoists this into <head>: keeps soft-404 URLs out of search results */}
      <meta name="robots" content="noindex" />
      <header className={menu.header}>
        <h1 className={`${menu.title} ${menu.scriptTitle}`}>{labels.notFoundTitle[lang]}</h1>
        <p>{labels.notFoundBody[lang]}</p>
      </header>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <Link to="/" className={`${buttonStyles.button} ${buttonStyles.md}`}>
          {labels.backHome[lang]}
        </Link>
        <Link to="/menu" className={`${buttonStyles.button} ${buttonStyles.md} ${buttonStyles.solid}`}>
          {labels.browseMenu[lang]}
        </Link>
      </div>
    </div>
  );
}
