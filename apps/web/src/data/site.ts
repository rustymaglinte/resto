/**
 * Public origin of the live site, used for absolute URLs (social previews, canonical links, search data).
 * PLACEHOLDER — set this to the real domain before launch. No trailing slash.
 */
export const SITE_URL = 'https://lutongbahay.com';

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
