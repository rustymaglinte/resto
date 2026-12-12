import type { DishSeed } from './types.ts';

/** desserts dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const desserts: DishSeed[] = [
  {
    id: 'halo-halo',
    name: 'Halo-Halo',
    category: 'desserts',
    signature: true,
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang tag-init ng Pilipinas sa isang mataas na baso. Inilalagay muna ang minatamis na beans, nata de coco, kaong, saging na saba, langka at gulaman, saka ang dinurog na yelo at gatas na evap, at pinapatungan ng aming ube halaya, leche flan, pinipig at isang scoop ng ube ice cream.',
        story: [
          'Halo-halo ang pangalan dahil iyon mismo ang gagawin bago ito kainin. Naging paboritong merienda ito noong ika-20 siglo, at bawat pamilya ay may sariling paniniwala kung ano ang dapat ilagay rito.',
          'Halos lahat ng laman nito ay gawa sa aming kusina, kasama ang minatamis na saba, ube halaya at leche flan. Haluin nang mabuti, at kainin bago matunaw ang yelo.',
        ],
        ingredients: [
          'Dinurog na yelo',
          'Gatas na evap',
          'Minatamis na beans',
          'Saging na saba',
          'Nata de coco',
          'Ube halaya',
          'Leche flan',
          'Pinipig',
        ],
        pairsWith: 'Mahabang kutsara at mainit na hapon.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'The Filipino summer in a tall glass. Sweet beans, nata de coco, kaong, saba, jackfruit and gulaman go in first, then a mound of finely shaved ice and evaporated milk, topped with our ube halaya, leche flan, toasted pinipig and a scoop of ube ice cream.',
        story: [
          'Halo-halo means mix-mix, which is exactly what you do before eating it. It became a merienda staple in the 20th century, and every family has a firm opinion on what belongs in it.',
          'Almost everything inside is made in our own kitchen, including the sweetened saba, the ube halaya and the leche flan. Stir well, then eat it before the ice melts.',
        ],
        ingredients: [
          'Shaved ice',
          'Evaporated milk',
          'Sweetened beans',
          'Saba banana',
          'Nata de coco',
          'Ube halaya',
          'Leche flan',
          'Pinipig',
        ],
        pairsWith: 'A long spoon and a hot afternoon.',
      },
    },
  },
  {
    id: 'leche-flan',
    name: 'Leche Flan',
    category: 'desserts',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Malapot at makinis na leche flan na gawa sa pula ng itlog, condensed milk, gatas na evap at kaunting balat ng kalamansi. Dahan-dahan itong pinasisingawan sa llanerang may maitim na arnibal, pinalalamig magdamag, saka binabaligtad para dumaloy ang arnibal sa gilid.',
        story: [
          'Nagmula ang leche flan sa flan ng Espanya, pero ginawa itong mas malinamnam ng mga Pilipino gamit ang pula lang ng itlog at de-latang gatas. Hindi kumpleto ang pista o Noche Buena kung wala nito.',
          'Pinasisingawan namin ito sa mahinang apoy para manatiling makinis at walang butas. Sumandok ng maraming karamelo mula sa ilalim sa bawat subo.',
        ],
        ingredients: [
          'Pula ng itlog',
          'Condensed milk',
          'Gatas na evap',
          'Asukal',
          'Balat ng kalamansi',
          'Banilya',
        ],
        pairsWith: 'Isang tasa ng mainit na salabat o kapeng barako.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'A dense, silky custard made with egg yolks, condensed milk, evaporated milk and a hint of calamansi zest. It is steamed gently in a llanera lined with dark caramel, then chilled overnight and turned out so the caramel runs down the sides.',
        story: [
          'Leche flan came from Spanish flan, but Filipino cooks made it richer by using only yolks and canned milk. No fiesta or Noche Buena table feels complete without one.',
          'We steam ours low and slow so it stays smooth, with no bubbles. Spoon up plenty of the caramel from the bottom with every bite.',
        ],
        ingredients: [
          'Egg yolks',
          'Condensed milk',
          'Evaporated milk',
          'Sugar',
          'Calamansi zest',
          'Vanilla',
        ],
        pairsWith: 'A cup of hot salabat or brewed barako coffee.',
      },
    },
  },
  {
    id: 'turon',
    name: 'Turon',
    category: 'desserts',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Hinog na saging na saba at hiwa ng matamis na langka na binalot sa lumpia wrapper, piniprito hanggang lumutong, saka binabalutan ng asukal na pula na natutunaw at nagiging malutong na karamelo. Mainit, malagkit at malutong sa labas, malambot at matamis sa loob.',
        story: [
          'Ang turon ang klasikong merienda sa kalye, na ibinebenta sa mga kariton at sari-sari store sa buong bansa. Minsan itong tinatawag na lumpiang saging.',
          'Pinipirito namin ito kapag may order para malutong pa ang karamelo pagdating sa inyo. Humingi ng isang scoop ng ube ice cream sa gilid.',
        ],
        ingredients: [
          'Saging na saba',
          'Langka',
          'Lumpia wrapper',
          'Asukal na pula',
          'Mantika',
        ],
        pairsWith: 'Isang scoop ng ube ice cream o isang baso ng buko juice.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Ripe saba banana and strips of sweet jackfruit rolled in a lumpia wrapper, fried until crisp, then coated in brown sugar that melts into a crackly caramel shell. Hot, sticky and crunchy outside, soft and fruity inside.',
        story: [
          'Turon is the classic street merienda, sold on sticks from carts and sari-sari stores across the country. It is sometimes called banana lumpia or banana cue’s crunchier cousin.',
          'We fry ours to order so the caramel is still crackling when it reaches you. Ask for a scoop of ube ice cream on the side.',
        ],
        ingredients: [
          'Saba banana',
          'Jackfruit',
          'Lumpia wrapper',
          'Brown sugar',
          'Vegetable oil',
        ],
        pairsWith: 'A scoop of ube ice cream or a glass of buko juice.',
      },
    },
  },
  {
    id: 'ube-halaya',
    name: 'Ube Halaya',
    category: 'desserts',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Inilagang ube na kinayod at dahan-dahang niluto sa gata, condensed milk at mantikilya, na hinahalo nang mano-mano nang mahigit isang oras hanggang lumapot, kumintab at maging matingkad na ube ang kulay. Malasa, malinamnam at matamis, at binubudburan ng latik.',
        story: [
          'Tinatanim ang ube sa buong Pilipinas, at isa ang halaya sa pinakamatandang paraan ng pagluluto nito. Matagal na itong panghimagas tuwing Pasko at pista, at batayan pa ng maraming ibang panghimagas.',
          'Sariwang ube ang kinukudkod namin at hindi pulbos o pampalasa, kaya natural at malalim ang kulay nito. Subukan ang isang kutsara nito sa ibabaw ng inyong halo-halo.',
        ],
        ingredients: [
          'Ube',
          'Gata ng niyog',
          'Condensed milk',
          'Mantikilya',
          'Asukal',
          'Latik',
        ],
        pairsWith: 'Isang tasa ng mainit na salabat o isang hiwa ng bibingka.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Purple yam boiled, grated and cooked down slowly with coconut milk, condensed milk and butter, stirred by hand for well over an hour until thick, glossy and deep violet. Earthy, nutty and sweet, finished with a scatter of toasted coconut curds called latik.',
        story: [
          'Ube is grown across the Philippines, and halaya is one of the oldest ways of cooking it. It has always been a Christmas and fiesta sweet, and it is the base of many other desserts.',
          'We grate fresh ube rather than using powder or flavoring, which is why the color is deep and natural. Try a spoonful on top of your halo-halo.',
        ],
        ingredients: [
          'Purple yam (ube)',
          'Coconut milk',
          'Condensed milk',
          'Butter',
          'Sugar',
          'Latik',
        ],
        pairsWith: 'A cup of hot salabat or a slice of bibingka.',
      },
    },
  },
  {
    id: 'bibingka',
    name: 'Bibingka',
    category: 'desserts',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Malambot na kakaning gawa sa galapong at gata, niluluto sa palayok na may dahon ng saging at may baga sa ibabaw at ilalim. Lumalabas itong bahagyang sunog, malambot at mabango, at pinapatungan ng itlog na maalat, kesong puti, mantikilya, asukal at kinayod na niyog.',
        story: [
          'Ang bibingka ang lasa ng Pasko sa Pilipinas. Ibinebenta ito sa labas ng simbahan pagkatapos ng Simbang Gabi, at maraming pamilya ang bumibili nito pauwi.',
          'Niluluto namin ito sa palayok gaya ng dati, kaya medyo natatagalan ang bawat isa. Sulit ang paghihintay habang mainit pa ito.',
        ],
        ingredients: [
          'Galapong',
          'Gata ng niyog',
          'Itlog',
          'Itlog na maalat',
          'Kesong puti',
          'Mantikilya',
          'Kinayod na niyog',
          'Dahon ng saging',
        ],
        pairsWith: 'Mainit na salabat o isang tasa ng tsokolate.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'A soft rice cake made from galapong and coconut milk, baked in a clay pot lined with banana leaves, with hot coals above and below. It comes out slightly charred, fluffy and fragrant, topped with salted egg, kesong puti, butter, sugar and grated coconut.',
        story: [
          'Bibingka is the taste of Christmas in the Philippines, sold outside churches after Simbang Gabi, the dawn Masses before Christmas Day. Many families buy it on the walk home.',
          'We bake ours in clay pots the old way, so each one takes a little time. It is worth the wait while it is still hot.',
        ],
        ingredients: [
          'Galapong (rice flour)',
          'Coconut milk',
          'Egg',
          'Salted egg',
          'Kesong puti',
          'Butter',
          'Grated coconut',
          'Banana leaf',
        ],
        pairsWith: 'Hot salabat or a cup of tsokolate.',
      },
    },
  },
];
