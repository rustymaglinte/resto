import { Hero } from '../components/Hero';
import { Story } from '../components/Story';
import { Dishes } from '../components/Dishes';
import { Location } from '../components/Location';
import { useUI } from '../ui/UIContext';
import { usePageTitle } from '../ui/usePageTitle';

export function HomePage() {
  const { openReserve, openStory, openDish } = useUI();
  usePageTitle();
  return (
    <>
      <Hero onReserve={openReserve} />
      <Story onMore={openStory} />
      <Dishes onMore={openDish} />
      <Location />
    </>
  );
}
