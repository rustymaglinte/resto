import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ButtonLink } from './Button';
import { LangToggle } from './LangToggle';
import { restaurant } from '@lutong-bahay/shared/restaurant';
import styles from './Navbar.module.css';
import { cx } from '../ui/cx';
import { useScrollLock } from '../ui/useScrollLock';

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
  const { pathname, key } = useLocation();

  // Close the mobile menu on any navigation (including Back)…
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setOpen(false);
  }
  // …and when the window grows past the mobile breakpoint (the menu button disappears there).
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 961px)');
    const onChange = () => desktop.matches && setOpen(false);
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);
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

  useScrollLock(open);

  // While the mobile menu is open: close on Esc, and make the page behind it
  // inert so keyboard focus and screen readers stay inside the menu.
  useEffect(() => {
    if (!open) return;
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(
      (el): el is HTMLElement => !!el,
    );
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Links go through the router; ScrollManager handles scrolling to "/#section" (including repeat clicks).
  const close = () => setOpen(false);

  return (
    <header className={cx(styles.nav, scrolled && styles.scrolled, open && styles.open)}>
      <nav className={`container ${styles.inner}`} aria-label="Main" lang="en">
        <Link to="/" className={styles.logo} onClick={close}>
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
                  onClick={close}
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
