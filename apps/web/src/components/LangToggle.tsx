import { useLang, type Lang } from '../i18n/lang';
import styles from './LangToggle.module.css';

const OPTIONS: { value: Lang; label: string; name: string }[] = [
  { value: 'en', label: 'EN', name: 'English' },
  { value: 'fil', label: 'FIL', name: 'Filipino' },
];

/** Switches the language of the dishes and Our Story sections. */
export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className={styles.toggle} role="group" aria-label="Language">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className={styles.option}
          aria-pressed={lang === o.value}
          title={o.name}
          onClick={() => setLang(o.value)}
        >
          {o.label}
          {/* visible text stays first in the name ("EN (English)") so voice control can say "click EN" */}
          <span className="visually-hidden"> ({o.name})</span>
        </button>
      ))}
    </div>
  );
}
