import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { absoluteUrl } from '../data/site';

/** Keeps <link rel="canonical"> and og:url pointing at the current page (set initially in index.html). */
export function CanonicalUrl() {
  const { pathname } = useLocation();
  useEffect(() => {
    const url = absoluteUrl(pathname);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
  }, [pathname]);
  return null;
}
