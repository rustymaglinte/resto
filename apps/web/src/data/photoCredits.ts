// Attribution for dish photos sourced from Wikimedia Commons (required by their CC BY / CC BY-SA licenses).
// Data: photo-credits.json (next to this file), also read by scripts/process-images.mjs.
// It lives in src/ (not design/) because it ships with the site.
import credits from './photo-credits.json';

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

/**
 * photo-credits.json is third-party metadata, so its links are only used if they point at the expected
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

export const photoCredits: PhotoCredit[] = (credits as PhotoCredit[]).map((c) => ({
  ...c,
  pageUrl: safeUrl(c.pageUrl),
  licenseUrl: safeUrl(c.licenseUrl),
}));
export const creditFor = (photoId: string) => photoCredits.find((c) => c.id === photoId);
