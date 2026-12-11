// Attribution for dish photos sourced from Wikimedia Commons (required by their CC BY / CC BY-SA licenses).
// Generated alongside the images: design/source-images/commons/credits.json

export interface PhotoCredit {
  id: string;
  file: string;
  pageUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  altEn: string;
  altFil: string;
  crop?: string;
}

// Glob instead of a plain import so the site still builds before any Commons photo exists.
const found = import.meta.glob<PhotoCredit[]>('../../design/source-images/commons/credits.json', {
  eager: true,
  import: 'default',
});

/**
 * credits.json is third-party metadata, so its links are only used if they point at the expected
 * sites over https. Old http:// license links are upgraded; anything else is dropped (rendered as text).
 */
const TRUSTED_HOSTS = ['commons.wikimedia.org', 'creativecommons.org'];
function safeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    if (url.protocol === 'http:') url.protocol = 'https:';
    const trusted = TRUSTED_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
    return url.protocol === 'https:' && trusted ? url.href : '';
  } catch {
    return '';
  }
}

export const photoCredits: PhotoCredit[] = (Object.values(found)[0] ?? []).map((c) => ({
  ...c,
  pageUrl: safeUrl(c.pageUrl),
  licenseUrl: safeUrl(c.licenseUrl),
}));
export const creditFor = (photoId: string) => photoCredits.find((c) => c.id === photoId);
