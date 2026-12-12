import type { DishSeed } from './types.ts';

/** rice-noodles dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const riceNoodles: DishSeed[] = [
  {
    id: 'pancit-canton',
    name: 'Pancit Canton',
    category: 'rice-noodles',
    signature: true,
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Makakapal na egg noodles na iginisa sa kawali kasama ng baboy, manok, hipon at maraming repolyo, karot, sitsaro at kintsay. Sumisipsip ang noodles ng malasang sarsa ng toyo, oyster sauce at sabaw, at pinipigaan ng kalamansi ang bawat plato bago ihain.',
        story: [
          'Dumating ang pancit sa Pilipinas sa pamamagitan ng mga kusinerong Tsino, at inihahain ang mahahabang noodles sa birthday para sa mahabang buhay. Kaya may pancit sa halos lahat ng handaang Pilipino.',
          'Niluluto namin ang pansit kapag inorder, nang paunti-unti, para manatiling malutong ang mga gulay. Pigaan ng kalamansi ang lahat bago kainin.',
        ],
        ingredients: [
          'Canton noodles',
          'Baboy',
          'Manok',
          'Hipon',
          'Repolyo',
          'Karot',
          'Sitsaro',
          'Kalamansi',
        ],
        pairsWith: 'Lumpiang shanghai at isang baso ng katas ng kalamansi.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Thick egg noodles stir-fried in a wok with pork, chicken, shrimp and a generous mix of cabbage, carrots, snow peas and celery. The noodles soak up a savory sauce of soy, oyster sauce and stock, and every plate is finished with a squeeze of calamansi.',
        story: [
          'Pancit came to the Philippines through Chinese cooks, and long noodles are served at birthdays for a long life. That is why there is a plate of it at almost every Filipino celebration.',
          'We cook pancit to order in small batches so the vegetables stay crisp. Squeeze the calamansi over everything just before you dig in.',
        ],
        ingredients: [
          'Canton egg noodles',
          'Pork',
          'Chicken',
          'Shrimp',
          'Cabbage',
          'Carrot',
          'Snow peas',
          'Calamansi',
        ],
        pairsWith: 'Lumpiang shanghai and a glass of calamansi juice.',
      },
    },
  },
  {
    id: 'pancit-palabok',
    name: 'Pancit Palabok',
    category: 'rice-noodles',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Malalambot na bihon na binuhusan ng malapot at kulay-kahel na sarsa mula sa sabaw ng hipon, atsuete at kaunting giniling na baboy. Pinapatungan ito ng dinurog na chicharon, hiniwang nilagang itlog, hipon, hinimay na tinapa, piniritong bawang at dahon ng sibuyas, at may kasamang kalamansi.',
        story: [
          'Paboritong merienda ang palabok sa Luzon, at madalas itong makita sa mga birthday at salu-salo sa hapon. Galing ang pangalan sa "labok", ang mga sangkap na isinasabog sa ibabaw.',
          'Ginagawa namin ang sarsa mula sa pinakuluang ulo ng hipon, kaya malalim ang lasa nito. Haluin muna ang lahat bago ang unang subo.',
        ],
        ingredients: [
          'Bihon',
          'Sabaw ng hipon',
          'Atsuete',
          'Hipon',
          'Chicharon',
          'Nilagang itlog',
          'Tinapa',
          'Dahon ng sibuyas',
        ],
        pairsWith: 'Kalamansi, kaunting patis at isang baso ng sago’t gulaman.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Soft rice noodles smothered in a thick orange sauce made from shrimp stock, annatto and a little ground pork. It is piled with crushed chicharon, sliced boiled egg, shrimp, flaked smoked fish, toasted garlic and scallions, then served with calamansi to squeeze over.',
        story: [
          'Palabok is a merienda favorite from Luzon, the plate that shows up at birthdays and afternoon gatherings. The name comes from "labok", the toppings scattered over the noodles.',
          'We make our sauce from simmered shrimp heads, which gives it a deep seafood flavor. Mix everything together before your first bite.',
        ],
        ingredients: [
          'Rice noodles',
          'Shrimp stock',
          'Annatto',
          'Shrimp',
          'Chicharon',
          'Boiled egg',
          'Tinapa flakes',
          'Scallions',
        ],
        pairsWith: 'Calamansi, a dash of patis and a glass of sago’t gulaman.',
      },
    },
  },
  {
    id: 'sinangag',
    name: 'Sinangag',
    category: 'rice-noodles',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang sinangag na bumubuo sa bawat silog na almusal. Piniprito ang bahaw na kanin sa mantikang may bawang at kaunting asin hanggang maghiwa-hiwalay ang bawat butil at bahagyang lumutong, saka binubudburan ng maraming malutong at ginintuang bawang.',
        story: [
          'Nagsimula ang sinangag sa ugaling hindi nagsasayang ng kanin. Ang natirang kanin sa hapunan ay nagiging almusal kinaumagahan, piniprito sa bawang sa kawali ring pinagprituhan ng itlog.',
          'Isang araw bago pa namin niluluto ang kanin para matuyo ang butil at hindi magdikit-dikit. Dagdagan ng pritong itlog ang anumang ulam para gawin itong silog.',
        ],
        ingredients: [
          'Bahaw na kanin',
          'Bawang',
          'Mantika',
          'Asin',
        ],
        pairsWith: 'Beef tapa, pritong bangus o lechon kawali na may pritong itlog.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Filipino garlic fried rice, the base of every silog breakfast. Day-old rice is fried in garlic oil with a little salt until each grain is separate and lightly toasted, then topped with a heap of crisp golden garlic bits.',
        story: [
          'Sinangag was born from the habit of never wasting rice. Leftover rice from last night’s dinner became the next morning’s breakfast, fried with garlic in the same pan as the eggs.',
          'We cook our rice the day before so the grains dry out and fry up loose. Add a fried egg to any ulam to make it a silog.',
        ],
        ingredients: [
          'Day-old jasmine rice',
          'Garlic',
          'Vegetable oil',
          'Sea salt',
        ],
        pairsWith: 'Beef tapa, fried bangus or lechon kawali with a fried egg.',
      },
    },
  },
  {
    id: 'arroz-caldo',
    name: 'Arroz Caldo',
    category: 'rice-noodles',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang aming lugaw na may luya at manok. Ginigisa ang bigas sa maraming luya, bawang at sibuyas, saka dahan-dahang pinakukuluan kasama ng manok at sabaw hanggang lumapot, at kinukulayan ng kaunting kasubha. Nilalagyan ito ng piniritong bawang, dahon ng sibuyas, nilagang itlog at kalamansi.',
        story: [
          'Espanyol ang pangalan, na ang ibig sabihin ay sabaw ng bigas, pero mas malapit ito sa lugaw ng mga Tsino. Sa bahay, ito ang pagkain tuwing tag-ulan, may sakit, o gabing-gabi na.',
          'Timplahan ang inyong mangkok ng patis at kalamansi sa mesa. Lagi kaming may dagdag na piniritong bawang para sa sinumang hihingi.',
        ],
        ingredients: [
          'Malagkit at bigas',
          'Manok',
          'Luya',
          'Bawang',
          'Kasubha',
          'Nilagang itlog',
          'Dahon ng sibuyas',
          'Kalamansi',
        ],
        pairsWith: 'Patis, kalamansi at pritong tokwa o lumpia sa gilid.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Our ginger rice porridge. Rice is toasted with plenty of ginger, garlic and onion, then simmered slowly with chicken and stock until thick and creamy, tinted with a little safflower. It comes topped with toasted garlic, scallions, a boiled egg and calamansi on the side.',
        story: [
          'The name is Spanish, meaning rice broth, but the dish owes most to Chinese congee. In Filipino homes it is the food for rainy days, sick days and late nights.',
          'Season your bowl at the table with patis and a squeeze of calamansi. We always add extra toasted garlic for anyone who asks.',
        ],
        ingredients: [
          'Glutinous and jasmine rice',
          'Chicken',
          'Ginger',
          'Garlic',
          'Safflower (kasubha)',
          'Boiled egg',
          'Scallions',
          'Calamansi',
        ],
        pairsWith: 'Patis, calamansi and a side of crispy tokwa or lumpia.',
      },
    },
  },
];
