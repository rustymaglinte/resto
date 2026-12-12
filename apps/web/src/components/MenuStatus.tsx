import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';
import { useMenu } from '../ui/menu';
import styles from './MenuStatus.module.css';

/** "Loading the menu…" or "The menu couldn't load. Try again", shown where dishes would be. Nothing once loaded. */
export function MenuStatus() {
  const { status, retry } = useMenu();
  const { lang } = useLang();
  if (status === 'ready') return null;
  if (status === 'loading') {
    return (
      <p className={styles.status} role="status">
        {labels.menuLoading[lang]}
      </p>
    );
  }
  return (
    <p className={styles.status} role="alert">
      {labels.menuError[lang]}{' '}
      <button type="button" className={styles.retry} onClick={retry}>
        {labels.tryAgain[lang]}
      </button>
    </p>
  );
}
