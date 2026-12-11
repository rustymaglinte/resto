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

export const photoCredits: PhotoCredit[] = Object.values(found)[0] ?? [];
export const creditFor = (photoId: string) => photoCredits.find((c) => c.id === photoId);
