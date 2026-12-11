import couple from '../assets/images/story/couple.webp';
import { storyContent } from '../data/content';
import { useReveal } from '../hooks/useReveal';
import { labels, useLang } from '../i18n/LanguageContext';
import { ArrowButton } from './Button';
import { Rosemary } from './Rosemary';
import panel from './Panel.module.css';
import styles from './Story.module.css';

export function Story({ onMore }: { onMore: () => void }) {
  const ref = useReveal<HTMLDivElement>();
  const { lang } = useLang();
  const copy = storyContent[lang];
  return (
    <section id="about" className={`container ${styles.section}`} aria-labelledby="story-title">
      <div ref={ref} className={`reveal ${panel.panel} ${styles.panel}`}>
        <img
          className={styles.photo}
          src={couple}
          alt={copy.photoAlt}
          lang={lang}
          width={503}
          height={398}
          loading="lazy"
        />
        <div className={styles.content} lang={lang}>
          <h2 id="story-title" className={panel.heading}>
            {copy.heading}
          </h2>
          {copy.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div>
            <ArrowButton onClick={onMore} aria-haspopup="dialog">
              {labels.moreAboutUs[lang]}
            </ArrowButton>
          </div>
        </div>
        <Rosemary className={panel.rosemary} />
      </div>
    </section>
  );
}
