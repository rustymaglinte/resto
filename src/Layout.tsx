import { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import type { Dish } from './data/dishes';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ReservationModal } from './components/ReservationModal';
import { DishModal } from './components/DishModal';
import { StoryModal } from './components/StoryModal';
import { StructuredData } from './components/StructuredData';
import { useLang } from './i18n/lang';
import { labels } from './i18n/labels';
import { UIContext, type UIActions } from './ui/UIContext';
import { ScrollManager } from './ui/ScrollManager';
import { CanonicalUrl } from './ui/CanonicalUrl';

/** Shared page shell: navbar, footer and the site-wide dialogs. Pages render in <Outlet />. */
export default function Layout() {
  const [reserveOpen, setReserveOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [dish, setDish] = useState<Dish | null>(null);

  // Close any open dialog when the page changes (e.g. the phone's Back button), so it can't
  // stay on screen over a different page.
  const { key } = useLocation();
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setDish(null);
    setStoryOpen(false);
    setReserveOpen(false);
  }
  const { lang } = useLang();

  const actions = useMemo<UIActions>(
    () => ({
      openReserve: () => {
        setDish(null);
        setReserveOpen(true);
      },
      openDish: setDish,
      openStory: () => setStoryOpen(true),
    }),
    [],
  );

  return (
    <UIContext.Provider value={actions}>
      <ScrollManager />
      <CanonicalUrl />
      <a href="#main" className="skip-link">
        {labels.skipToContent[lang]}
      </a>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer onReserve={actions.openReserve} />

      <ReservationModal open={reserveOpen} onClose={() => setReserveOpen(false)} />
      <DishModal dish={dish} onClose={() => setDish(null)} onReserve={actions.openReserve} />
      <StoryModal open={storyOpen} onClose={() => setStoryOpen(false)} />
      <StructuredData />
    </UIContext.Provider>
  );
}
