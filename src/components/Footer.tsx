import { Link } from 'react-router';
import { fullAddress, hoursSummary, restaurant } from '../data/restaurant';
import { Button } from './Button';
import { FacebookIcon, InstagramIcon, MailIcon, TiktokIcon } from './Icons';
import styles from './Footer.module.css';
import { labels, useLang } from '../i18n/LanguageContext';

export function Footer({ onReserve }: { onReserve: () => void }) {
  const { lang } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.cta}`}>
        <p className={styles.ctaTitle}>Hungry? Your table is waiting.</p>
        <Button size="lg" solid onClick={onReserve} lang={lang}>
          {labels.reserveTable[lang]}
        </Button>
      </div>

      <div className={`container ${styles.grid}`}>
        <div>
          <Link to="/" className={styles.logo}>
            {restaurant.name}
          </Link>
          <p className={styles.blurb}>
            Filipino home cooking made the way our families taught us: slowly, generously and with plenty of garlic.
          </p>
          <div className={styles.social}>
            <a href={restaurant.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <FacebookIcon />
            </a>
            <a href={restaurant.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href={restaurant.social.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok">
              <TiktokIcon />
            </a>
            <a href={`mailto:${restaurant.email}`} aria-label="Email us">
              <MailIcon />
            </a>
          </div>
        </div>

        <nav aria-label="Footer">
          <p className={styles.heading}>Explore</p>
          <ul className={styles.list}>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/#about">About</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/#location">Location</Link></li>
          </ul>
        </nav>

        <div>
          <p className={styles.heading}>Visit</p>
          <address>
            {fullAddress}
            <br />
            <a href={`tel:${restaurant.phone.replace(/\s/g, '')}`}>{restaurant.phone}</a>
            <br />
            <a href={`mailto:${restaurant.email}`}>{restaurant.email}</a>
          </address>
        </div>

        <div>
          <p className={styles.heading}>Hours</p>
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

      <div className={`container ${styles.bottom}`}>
        <span>© {year} {restaurant.name}. All rights reserved.</span>
        <span>
          <Link to="/credits" lang={lang}>{labels.photoCredits[lang]}</Link> · Kain na!
        </span>
      </div>
    </footer>
  );
}
