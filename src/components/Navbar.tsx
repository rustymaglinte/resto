import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { ButtonLink } from './Button';
import { LangToggle } from './LangToggle';
import { restaurant } from '../data/restaurant';
import styles from './Navbar.module.css';

// The navbar stays in English whichever language is selected.
// `section` is the matching section id on the home page (used for scroll highlighting).
const LINKS = [
  { to: '/', section: 'home', label: 'Home' },
  { to: '/#about', section: 'about', label: 'About' },
  { to: '/menu', section: 'menu', label: 'Menu' },
  { to: '/#location', section: 'location', label: 'Location' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = onHome ? activeSection : pathname.startsWith('/menu') ? 'menu' : '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // On the home page, highlight the section currently in view.
  useEffect(() => {
    if (!onHome) return;
    const sections = LINKS.map((l) => document.getElementById(l.section)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSection(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [onHome]);

  // Lock page scroll and allow Esc while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  // Already on the home page: just scroll to the section instead of re-navigating.
  const onLinkClick = (e: MouseEvent, to: string) => {
    close();
    if (!onHome || !(to === '/' || to.startsWith('/#'))) return;
    e.preventDefault();
    const id = to === '/' ? 'home' : to.slice(2);
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
    history.replaceState(history.state, '', to);
  };

  return (
    <header className={[styles.nav, scrolled && styles.scrolled, open && styles.open].filter(Boolean).join(' ')}>
      <nav className={`container ${styles.inner}`} aria-label="Main" lang="en">
        <Link to="/" className={styles.logo} onClick={(e) => onLinkClick(e, '/')}>
          {restaurant.name}
        </Link>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="main-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <div id="main-menu" className={styles.menu}>
          <ul className={styles.links}>
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  aria-current={active === l.section ? 'true' : undefined}
                  onClick={(e) => onLinkClick(e, l.to)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className={styles.langItem}>
              <LangToggle />
            </li>
            <li className={styles.contactItem}>
              <ButtonLink href={`mailto:${restaurant.email}`} onClick={close}>
                Contact Us
              </ButtonLink>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
