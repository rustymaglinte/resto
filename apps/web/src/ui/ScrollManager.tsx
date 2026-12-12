import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/** "#about" → "about"; tolerates malformed escapes like "#%" instead of throwing. */
function hashToId(hash: string) {
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Router-aware scrolling:
 * - "/#section" (from any page, and on repeat clicks) scrolls to that section;
 * - a new page starts at the top;
 * - Back/Forward (POP) leaves the browser's own scroll position alone.
 *
 * Keyed on location.key so clicking the same link twice still scrolls.
 */
export function ScrollManager() {
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) {
      const id = hashToId(hash);
      // wait a frame so the target page has rendered
      const raf = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      });
      return () => cancelAnimationFrame(raf);
    }
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key, hash, navigationType]);

  return null;
}
