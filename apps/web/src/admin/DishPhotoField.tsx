import { useEffect, useRef, useState } from 'react';
import type { AdminDish } from '@lutong-bahay/shared/api';
import { photoUrl } from '../data/dishes';
import { api, type ApiError } from '../lib/api';
import styles from './admin.module.css';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 12 * 1024 * 1024;

/**
 * The dish's photo in the editor: pick a file, preview it, upload. The server crops it to the dish
 * card's shape and compresses it, so any phone photo works.
 */
export function DishPhotoField({ dish, onChange }: { dish: AdminDish | null; onChange: (dish: AdminDish) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Free the preview's memory when it's replaced or the editor closes.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  if (!dish) return <p className={styles.muted}>Save the dish first, then add its photo here.</p>;

  const current = dish.photoUrl ?? (dish.photo ? photoUrl(dish.photo) : undefined);

  const choose = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError('Please choose a JPEG, PNG or WebP photo.');
    if (f.size > MAX_BYTES) return setError('That photo is over 12 MB. Please choose a smaller one.');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    if (input.current) input.current.value = '';
  };

  const run = async (request: () => Promise<{ dish: AdminDish }>) => {
    setBusy(true);
    setError(null);
    try {
      onChange((await request()).dish);
      reset();
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.photoField}>
      <div className={styles.photoFrame}>
        {preview || current ? (
          <img src={preview ?? current} alt="" className={styles.dishThumb} />
        ) : (
          <span className={styles.muted}>No photo yet: the website shows a “photo coming soon” card.</span>
        )}
        {preview && <span className={styles.hint}>Preview. It will be cropped to the card’s shape.</span>}
      </div>
      <div className={styles.editor}>
        <label className={styles.secondary}>
          {current ? 'Choose a new photo' : 'Choose a photo'}
          <input
            ref={input}
            type="file"
            accept={TYPES.join(',')}
            className="visually-hidden"
            onChange={(e) => choose(e.target.files?.[0])}
          />
        </label>
        {file && (
          <div className={styles.rowActions}>
            <button type="button" className={styles.primary} disabled={busy} onClick={() => run(() => api(`/admin/menu/${dish.id}/photo`, { method: 'PUT', file }))}>
              {busy ? 'Uploading…' : 'Upload photo'}
            </button>
            <button type="button" className={styles.linkButton} onClick={reset}>
              Cancel
            </button>
          </div>
        )}
        {dish.photoUrl && !file && (
          <button
            type="button"
            className={styles.linkButton}
            disabled={busy}
            onClick={() => window.confirm('Remove this photo?') && run(() => api(`/admin/menu/${dish.id}/photo`, { method: 'DELETE' }))}
          >
            Remove uploaded photo
          </button>
        )}
        <span className={styles.hint}>JPEG, PNG or WebP, up to 12 MB. A landscape photo of the plate works best.</span>
        {error && (
          <span className={styles.error} role="alert">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
