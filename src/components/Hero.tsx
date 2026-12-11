import chicken from '../assets/images/hero/chicken.webp';
import pepper from '../assets/images/hero/pepper.webp';
import salt from '../assets/images/hero/salt.webp';
import { Button } from './Button';
import styles from './Hero.module.css';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';

export function Hero({ onReserve }: { onReserve: () => void }) {
  const { lang } = useLang();
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title">
      <svg className={styles.wave} viewBox="0 0 1512 360" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 232 C 160 180, 330 142, 480 142 C 680 142, 900 190, 1100 245 C 1260 290, 1400 300, 1512 296 L1512 360 L0 360 Z"
          fill="#446d09"
        />
      </svg>

      <div className={`container ${styles.inner}`}>
        <div>
          <h1 id="hero-title" className={styles.title}>
            {labels.heroLine1[lang]}
            <br />
            {labels.heroLine2[lang]}
          </h1>
          <Button size="lg" onClick={onReserve}>
            {labels.dineWithUs[lang]}
          </Button>
        </div>

        <div className={styles.art}>
          <div className={styles.plateWrap}>
            <img
              className={styles.plate}
            src={chicken}
            alt={labels.heroAlt[lang]}
            width={501}
            height={549}
              fetchPriority="high"
            />
          </div>
          <img className={styles.pepper} src={pepper} alt="" width={149} height={177} />
          <img className={styles.salt} src={salt} alt="" width={151} height={156} />
        </div>
      </div>
    </section>
  );
}
