import type { DishSeed } from './types.ts';

/** chicken dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const chicken: DishSeed[] = [
  {
    id: 'roasted-chicken',
    name: 'Roasted Chicken',
    category: 'chicken',
    copy: {
      fil: {
        alt: 'Ginintuang inihaw na hita ng manok sa plato na may sarsa at dahon ng halamang-gamot',
        summary:
          'Buong manok na ibinabad magdamag sa kalamansi, tanglad, bawang at kaunting atsuete, saka inihaw sa hurno hanggang lumutong at maging ginintuan ang balat. Inihahain kasama ng sarili nitong katas at mga inihaw na gulay.',
        story: [
          'Ito ang aming pagpupugay sa mga lechon manok sa kanto na kinalakihan namin, ginawang mas espesyal para sa hapag-kainan.',
          'Isinisilid namin ang tanglad sa loob ng manok para umabot ang bango nito sa bawat kagat. Mabibili nang kalahati o buo.',
        ],
        ingredients: ['Free-range na manok', 'Kalamansi', 'Tanglad', 'Bawang', 'Langis ng atsuete', 'Rosemary', 'Mga lamang-ugat'],
        pairsWith: 'Java rice at ang aming lutong-bahay na sarsang atay.',
      },
      en: {
        alt: 'Golden roasted chicken leg served on a plate with sauce and herbs',
        summary:
          'A whole chicken marinated overnight in calamansi, lemongrass, garlic and a little annatto, then roasted until the skin is crisp and burnished gold. Served with its pan juices and a tangle of roasted vegetables.',
        story: [
          'Think of it as our love letter to the lechon manok stands we grew up beside, made a little more special for the dinner table.',
          'The lemongrass is stuffed inside the bird so the aroma reaches every bite. Available as a half or whole chicken.',
        ],
        ingredients: ['Free-range chicken', 'Calamansi', 'Lemongrass', 'Garlic', 'Annatto oil', 'Rosemary', 'Root vegetables'],
        pairsWith: 'Java rice and our homemade liver sauce.',
      },
    },
  },
  {
    id: 'chicken-inasal',
    name: 'Chicken Inasal',
    category: 'chicken',
    signature: true,
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang inihaw na manok ng Bacolod. Ibinababad ang pitso’t hita sa kalamansi, suka, tanglad, luya at bawang, saka iniihaw sa uling habang pinapahiran ng langis ng atsuete hanggang mausok, kulay-kahel at bahagyang masunog ang balat. Maasim-asim, makatas at mabango hanggang sa loob.',
        story: [
          'Mula ang inasal sa Bacolod sa Negros Occidental, kung saan may mga buong kalye ng ihawan. Ang ibig sabihin ng salita ay niluto sa apoy.',
          'Kainin ito tulad ng sa Bacolod: buhusan ang kanin ng kaunting chicken oil na may atsuete, at isawsaw ang bawat subo sa aming sinamak, ang maanghang na sukang niyog na kami mismo ang gumagawa.',
        ],
        ingredients: [
          'Hita at pitso ng manok',
          'Kalamansi',
          'Sukang niyog',
          'Tanglad',
          'Luya',
          'Bawang',
          'Langis ng atsuete',
        ],
        pairsWith: 'Sinangag, chicken oil at sinamak na may kalamansi.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Bacolod’s grilled chicken. Leg quarters are marinated in calamansi, vinegar, lemongrass, ginger and garlic, then grilled over charcoal and basted with annatto oil until the skin is smoky, golden orange and lightly charred. Tangy, juicy and fragrant all the way through.',
        story: [
          'Inasal comes from Bacolod in Negros Occidental, where whole streets are lined with grill stalls. The word itself simply means cooked over fire.',
          'Do it the Bacolod way: spoon a little of the annatto chicken oil over your rice, and dip each bite in our sinamak, a spiced coconut vinegar we make in-house.',
        ],
        ingredients: [
          'Chicken leg quarter',
          'Calamansi',
          'Coconut vinegar',
          'Lemongrass',
          'Ginger',
          'Garlic',
          'Annatto oil',
        ],
        pairsWith: 'Garlic rice, chicken oil and sinamak with calamansi.',
      },
    },
  },
  {
    id: 'tinolang-manok',
    name: 'Tinolang Manok',
    category: 'chicken',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Malinaw at maluyang sabaw ng manok na niluluto gaya ng kay lola. Ginigisa ang manok na may buto sa maraming luya, bawang at sibuyas, tinitimplahan ng patis, saka pinakukuluan kasama ng hilaw na papaya at tinatapos sa dahon ng malunggay at dahon ng sili.',
        story: [
          'Sa sobrang tanda ng tinola, nabanggit pa ito sa Noli Me Tangere ni José Rizal, at ito pa rin ang sabaw na niluluto ng mga pamilyang Pilipino para sa sinumang masama ang pakiramdam.',
          'Hilaw na papaya ang ginagamit namin kapag maganda ito sa palengke, at sayote naman kung hindi. Pareho silang malambot at manamis-namis sa sabaw.',
        ],
        ingredients: [
          'Manok na may buto',
          'Luya',
          'Hilaw na papaya',
          'Dahon ng malunggay',
          'Dahon ng sili',
          'Bawang',
          'Patis',
        ],
        pairsWith: 'Mainit na kanin at patis na may dinikdik na siling labuyo.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'A clear, gingery chicken soup made the way our lola did. Bone-in chicken is sautéed with plenty of ginger, garlic and onion, seasoned with fish sauce, then simmered with green papaya and finished with a handful of malunggay and chili leaves.',
        story: [
          'Tinola is old enough to appear in José Rizal’s Noli Me Tángere, and it is still the soup Filipino families make for anyone who is feeling under the weather.',
          'We use green papaya when it is in good shape at the market and sayote when it is not. Both are tender and lightly sweet in the broth.',
        ],
        ingredients: [
          'Bone-in chicken',
          'Ginger',
          'Green papaya',
          'Malunggay leaves',
          'Chili leaves',
          'Garlic',
          'Fish sauce',
        ],
        pairsWith: 'Steamed rice and patis with crushed siling labuyo.',
      },
    },
  },
  {
    id: 'chicken-afritada',
    name: 'Chicken Afritada',
    category: 'chicken',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Mga piraso ng manok na pinaprito muna sa kaunting mantika, saka pinalambot sa tomato sauce kasama ng bawang, sibuyas, dahon ng laurel at patis. Inilalagay sa huli ang patatas, karot, at pula at berdeng bell pepper, kaya magaan, malasa at bahagyang matamis ang ulam na ito.',
        story: [
          'Isa ang afritada sa mga ulam na may tomato sauce na dumating sa atin mula sa lutuing Espanyol at naging pang-araw-araw na pagkaing Pilipino. Mas magaan at banayad ito kaysa sa caldereta at menudo.',
          'Ito ang ulam na lagi naming dala sa bawat salu-salo. Bagay ito sa mga bata at sa sinumang ayaw ng maanghang.',
        ],
        ingredients: [
          'Hita at pakpak ng manok',
          'Tomato sauce',
          'Patatas',
          'Karot',
          'Bell pepper',
          'Bawang',
          'Sibuyas',
          'Dahon ng laurel',
        ],
        pairsWith: 'Mainit na kanin at isang baso ng sago’t gulaman.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Chicken pieces browned in a little oil, then braised in tomato sauce with garlic, onion, bay leaf and fish sauce until tender. Potatoes, carrots and red and green bell peppers go in near the end, giving a bright, mild and gently sweet stew.',
        story: [
          'Afritada is one of the tomato-based stews that came to us through Spanish cooking and became everyday Filipino food. It is a lighter, milder cousin of caldereta and menudo.',
          'This is the stew we bring to every potluck. It is a good choice for kids and for anyone who prefers food without much heat.',
        ],
        ingredients: [
          'Chicken thigh and drumstick',
          'Tomato sauce',
          'Potato',
          'Carrot',
          'Bell pepper',
          'Garlic',
          'Onion',
          'Bay leaf',
        ],
        pairsWith: 'Steamed rice and a glass of sago’t gulaman.',
      },
    },
  },
];
