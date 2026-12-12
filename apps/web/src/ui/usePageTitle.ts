import { useEffect } from 'react';

const SITE = 'Lutong Bahay';

/** Sets the browser tab title for the current page. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE} | Filipino Home-Cooked Food`;
  }, [title]);
}
