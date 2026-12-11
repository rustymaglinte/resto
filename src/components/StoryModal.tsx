import couple from '../assets/images/story/couple.webp';
import { storyContent } from '../data/content';
import { Modal } from './Modal';
import { useLang } from '../i18n/LanguageContext';

export function StoryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const copy = storyContent[lang];
  return (
    <Modal open={open} onClose={onClose} title={copy.heading} lang={lang}>
      <div style={{ display: 'grid', gap: '1.1rem', fontSize: '1.0625rem' }}>
        <img
          src={couple}
          alt={copy.photoAlt}
          width={503}
          height={398}
          style={{ width: '100%', maxHeight: 300, objectFit: 'cover', marginBottom: '0.5rem', borderRadius: 'var(--radius-photo)' }}
        />
        {copy.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {copy.more.map((p, i) => (
          <p
            key={p}
            style={
              i === copy.more.length - 1
                ? { fontFamily: 'var(--font-script)', fontSize: '2rem', color: 'var(--white)' }
                : undefined
            }
          >
            {p}
          </p>
        ))}
      </div>
    </Modal>
  );
}
