import type { Lang } from './lang';

/** Translated UI copy: landing page, buttons and small labels. */
export const labels = {
  // Landing page (hero)
  heroLine1: { fil: 'Masarap na inihanda,', en: 'Deliciously prepared,' },
  heroLine2: { fil: 'pagkaing lutong-bahay.', en: 'home-cooked food.' },
  heroAlt: {
    fil: 'Buong inihaw na manok sa bandehado na may inihaw na gulay, lemon at rosemary',
    en: 'Whole roasted chicken on a platter with roasted vegetables, lemon and rosemary',
  },

  skipToContent: { fil: 'Lumaktaw sa nilalaman', en: 'Skip to content' },

  // Buttons (the navbar is not translated — it stays English)
  dineWithUs: { fil: 'Kumain kasama namin', en: 'Dine with us' },
  moreAboutUs: { fil: 'Higit Pa Tungkol sa Amin', en: 'More About Us' },
  moreOnDish: { fil: 'Higit pa sa Putaheng Ito', en: 'More on this Dish' },
  reserveTable: { fil: 'Magpareserba ng Mesa', en: 'Reserve a table' },
  getDirections: { fil: 'Paano Pumunta Rito', en: 'Get directions' },
  requestReservation: { fil: 'Ipadala ang Reserbasyon', en: 'Request reservation' },
  done: { fil: 'Sige, salamat', en: 'Done' },
  viewReservation: { fil: 'Tingnan ang reserbasyon', en: 'View reservation' },
  close: { fil: 'Isara', en: 'Close' },

  seeFullMenu: { fil: 'Tingnan ang Buong Menu', en: 'See the full menu' },

  // Dish pop-up
  keyIngredients: { fil: 'Mga pangunahing sangkap', en: 'Key ingredients' },
  bestWith: { fil: 'Masarap kasama ng', en: 'Best enjoyed with' },

  // Menu pages
  menuTitle: { fil: 'Ang Aming Menu', en: 'Our Menu' },
  menuIntro: {
    fil: 'Pumili ng kategorya para makita ang mga putahe. Lahat ay niluluto namin araw-araw, sa paraang natutunan namin sa bahay.',
    en: 'Pick a category to see its dishes. Everything is cooked fresh every day, the way we learned at home.',
  },
  allCategories: { fil: 'Lahat ng kategorya', en: 'All categories' },
  categoriesNav: { fil: 'Mga kategorya ng menu', en: 'Menu categories' },
  signature: { fil: 'Pinakapaborito', en: 'Signature' },
  soldOut: { fil: 'Ubos na ngayong araw', en: 'Sold out today' },
  menuLoading: { fil: 'Kinukuha ang menu…', en: 'Loading the menu…' },
  menuError: { fil: 'Hindi namin maipakita ang menu ngayon.', en: 'We couldn’t load the menu right now.' },
  tryAgain: { fil: 'Subukang muli', en: 'Try again' },
  noDishesYet: { fil: 'Wala pang putahe rito sa ngayon.', en: 'No dishes here yet.' },
  photoComingSoon: { fil: 'Darating ang larawan', en: 'Photo coming soon' },

  // Photo credits page
  creditsTitle: { fil: 'Pagkilala sa mga Larawan', en: 'Photo Credits' },
  creditsIntro: {
    fil: 'Ang ilan sa mga larawan ng putahe ay mula sa Wikimedia Commons, at ginagamit namin ang mga ito ayon sa kanilang lisensiya. Salamat sa mga litratistang nagbahagi ng kanilang gawa.',
    en: 'Some of our dish photos come from Wikimedia Commons and are used under their licenses. Thank you to the photographers who shared their work.',
  },
  creditsChanges: {
    fil: 'Ang mga larawan ay kinrop at niliitan para sa website na ito. Ang mga binagong bersiyon ng mga larawang CC BY-SA ay ibinabahagi rin sa ilalim ng parehong lisensiya.',
    en: 'Photos have been cropped and resized for this website. Our adapted versions of CC BY-SA photos are shared under the same license.',
  },
  photoBy: { fil: 'Larawan ni', en: 'Photo by' },
  license: { fil: 'Lisensiya', en: 'License' },
  source: { fil: 'Pinagmulan', en: 'Source' },
  photoCredits: { fil: 'Pagkilala sa mga larawan', en: 'Photo credits' },

  // Not found page
  notFoundTitle: { fil: 'Hindi mahanap ang pahina', en: 'Page not found' },
  notFoundBody: {
    fil: 'Hindi namin mahanap ang pahinang iyan. Maaaring nailipat ito, o mali ang pagkakasulat ng link.',
    en: 'We couldn’t find that page. It may have moved, or the link may be mistyped.',
  },
  backHome: { fil: 'Bumalik sa simula', en: 'Back to home' },
  browseMenu: { fil: 'Tingnan ang menu', en: 'Browse the menu' },
} satisfies Record<string, Record<Lang, string>>;

/** "5 dishes" / "5 putahe" */
export const dishCount = (lang: Lang, n: number) =>
  lang === 'fil' ? `${n} putahe` : `${n} ${n === 1 ? 'dish' : 'dishes'}`;

