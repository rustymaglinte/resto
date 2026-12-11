import { locationContent } from '../data/content';
import { fullAddress, hoursSummary, restaurant } from '../data/restaurant';
import { useReveal } from '../hooks/useReveal';
import { Arrow } from './Button';
import { Rosemary } from './Rosemary';
import panel from './Panel.module.css';
import buttonStyles from './Button.module.css';
import styles from './Location.module.css';
import { labels, useLang } from '../i18n/LanguageContext';

export function Location() {
  const ref = useReveal<HTMLDivElement>();
  const { lang } = useLang();
  const mapQuery = encodeURIComponent(`${restaurant.name}, ${fullAddress}`);

  return (
    <section id="location" className={`container ${styles.section}`} aria-labelledby="location-title">
      <div ref={ref} className={`reveal ${panel.panel} ${styles.panel}`}>
        <h2 id="location-title" className={panel.heading}>
          Where to
          <br />
          find us
        </h2>
        <div>
          <p>{locationContent.body}</p>
          <div className={styles.details}>
            <div>
              <span className={styles.label}>Address</span>
              <address>{fullAddress}</address>
              <a href={`tel:${restaurant.phone.replace(/\s/g, '')}`}>{restaurant.phone}</a>
            </div>
            <div>
              <span className={styles.label}>Opening hours</span>
              <dl className={styles.hours}>
                {hoursSummary().map((h) => (
                  <div key={h.days} style={{ display: 'contents' }}>
                    <dt>{h.days}</dt>
                    <dd>{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
        <Rosemary className={panel.rosemary} />
      </div>

      <div className={styles.map}>
        <iframe
          title={`Map showing ${restaurant.name}`}
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p className={styles.directions}>
        <a
          className={buttonStyles.arrowLink}
          href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
          target="_blank"
          rel="noreferrer"
          lang={lang}
        >
          <span>{labels.getDirections[lang]}</span>
          <Arrow />
        </a>
      </p>
    </section>
  );
}
