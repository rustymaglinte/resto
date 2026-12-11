import type { Lang } from '../i18n/LanguageContext';

// Section copy, kept separate from components so it is easy to edit.

type StoryCopy = { heading: string; photoAlt: string; intro: string[]; more: string[] };

export const storyContent: Record<Lang, StoryCopy> = {
  fil: {
    heading: 'Ang Aming Kuwento',
    photoAlt: 'Ang dalawang nagtatag na masayang nagtatawanan habang naghahanda ng gulay sa kanilang kusina',
    intro: [
      'Nagsimula ang aming paglalakbay sa pagluluto sa aming maliit na kusina, kung saan pinupuno ng bango ng lutong-bahay ang hangin at pinag-aalab ang aming pagmamahal sa pagkain. Dahil sa mga resipe ng pamilya at sa hangaring lumikha ng isang bagay na tunay na espesyal, napagpasyahan naming gawing negosyo ang aming hilig sa pagluluto.',
    ],
    more: [
      'Lutong bahay: iyan ang pangako sa likod ng bawat platong inihahain namin. Bago pa nagkaroon ng restawran, mayroon munang maliit na kusina sa isang apartment, isang kawaling gamit na gamit, at isang kuwaderno ng mga resipeng ipinamana ng aming mga lola, puno ng sulat sa gilid at talsik ng toyo.',
      'Tuwing Sabado at Linggo, nagluluto kami para sa mga kaibigang nagtatagal nang higit sa kanilang balak. Sa pagitan ng ikatlong balik sa adobo at huling kutsara ng halo-halo, may nagsabing, "Dapat talaga kayong magbukas ng kainan." Tinawanan lang namin iyon noong una. Pagkatapos, nagsimula kaming mag-ipon.',
      'Binuksan namin ang aming pinto na may maikling menu, ilang mesa, at ang parehong patakarang sinusunod namin sa bahay: gumamit ng magagandang sangkap, huwag magmadali, at huwag kalimutan ang bawang. Hanggang ngayon, namamalengke pa rin kami tuwing umaga, kami pa rin ang gumigiling ng mani para sa kare-kare, at ilang oras pa rin naming pinakukuluan ang bulalo, dahil ganoon ang ginagawa sa mga kusinang kinalakihan namin.',
      'Ngayon, medyo lumaki na ang Lutong Bahay, pero pakiramdam pa rin nito ay hapag ng pamilya. Narito man kayo para sa mabilisang tanghalian, handaan sa kaarawan, o para matikman ang pagkaing nami-miss ninyo mula sa probinsiya, sana ay umalis kayong busog, masaya, at nagpaplano na ng susunod ninyong pagbisita.',
      'Salamat, at kain na!',
    ],
  },
  en: {
    heading: 'Our Story',
    photoAlt: 'The two founders laughing together while preparing vegetables in their home kitchen',
    intro: [
      'Our culinary adventure began in our tiny kitchen, where the aroma of home-cooked meals filled the air and sparked our shared passion for food. Inspired by family recipes and a desire to create something truly special, we decided to turn our love for cooking into a business venture.',
    ],
    more: [
      'Lutong Bahay means "home cooking", and that is the promise behind every plate we serve. Long before there was a restaurant, there was a small apartment kitchen, a well-loved wok and a notebook of recipes passed down from our lolas, scribbled with notes in the margins and splashed with soy sauce.',
      'On weekends we would cook for friends who stayed far longer than they meant to. Somewhere between the third serving of adobo and the last spoonful of halo-halo, someone said, "You should really open a place." We laughed at first. Then we started saving.',
      'We opened our doors with a short menu, a handful of tables and the same rule we cook by at home: use good ingredients, take your time and never skip the garlic. We still buy our produce from the market every morning, grind our own peanuts for kare-kare and simmer our bulalo for hours, because that is how it was done in the kitchens we grew up in.',
      'Today Lutong Bahay is a little bigger, but it still feels like a family table. Whether you are here for a quick lunch, a birthday feast or a taste of the food you miss from home, we hope you leave full, happy and already planning your next visit.',
      'Salamat, and kain na!',
    ],
  },
};

export const dishesIntro: Record<Lang, { heading: string; body: string }> = {
  fil: {
    heading: 'Ang Aming mga Paborito',
    body: 'Ito ang pinakamamahal na putahe mula sa bawat bahagi ng aming menu: ang mga inoorder ng aming mga suki linggo-linggo. Bawat isa ay gawa ng pagmamahal at niluto sa paraang natutunan namin sa bahay.',
  },
  en: {
    heading: 'Signature Dishes',
    body: 'The most-loved dish from every part of our menu: the plates our regulars order week after week. Every one is a labor of love, cooked the way we learned at home.',
  },
};

export const locationContent = {
  heading: 'Where to find us',
  body: 'Tucked into a quiet corner of Poblacion, our doors are a short walk from the main road, with street parking nearby. Come hungry, bring the family, and let us cook for you. Walk-ins are always welcome, and reservations are recommended on weekends.',
};
