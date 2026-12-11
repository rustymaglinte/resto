import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Router-aware scrolling: jump to the #section in the URL (e.g. "/#about" from another page),
 * otherwise start each new page at the top.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // wait a frame so the target page has rendered
      const id = decodeURIComponent(hash.slice(1));
      const raf = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      });
      return () => cancelAnimationFrame(raf);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
