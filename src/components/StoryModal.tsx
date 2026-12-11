import couple from '../assets/images/story/couple.webp';
import { storyContent } from '../data/content';
import { Modal } from './Modal';
import { useLang } from '../i18n/lang';
import styles from './StoryModal.module.css';

export function StoryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const copy = storyContent[lang];
  const paragraphs = [...copy.intro, ...copy.more];
  const signOff = paragraphs.pop();
  return (
    <Modal open={open} onClose={onClose} title={copy.heading}>
      <div className={styles.body}>
        <img className={styles.photo} src={couple} alt={copy.photoAlt} width={503} height={398} />
        {paragraphs.map((p, i) => (
          // static copy: the index is a stable key (and safe if two paragraphs ever match)
          <p key={i}>{p}</p>
        ))}
        <p className={styles.signOff}>{signOff}</p>
      </div>
    </Modal>
  );
}
