import type { DishSeed } from './types.ts';

/** seafood dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const seafood: DishSeed[] = [
  {
    id: 'seafood-special',
    name: 'Seafood Special',
    category: 'seafood',
    photo: 'seafood',
    copy: {
      fil: {
        alt: 'Bandehado ng pinasingawang alimango at hipon sa garlic butter',
        summary:
          'Ang aming pang-handaang bandehado, ginawa para pagsaluhan. Pinasingawan ang sariwang alimango kasama ng luya at tanglad, saka pinatungan ng hipong inihalo sa garlic butter, kalamansi at kaunting sili. Pinakamasarap kapag kinamay.',
        story: [
          'Hango sa mga boodle fight tuwing reunion ng pamilya, dumarating ang bandehadong ito sa mesa na handang pagsaluhan ng buong barkada.',
          'Tuwing umaga namin binibili ang aming lamang-dagat, kaya limitado lamang ito. Itanong sa aming server kung ano ang sariwang dumating ngayong araw.',
        ],
        ingredients: ['Alimango', 'Sugpo', 'Garlic butter', 'Luya', 'Tanglad', 'Kalamansi', 'Siling labuyo'],
        pairsWith: 'Sinangag at ang aming espesyal na sukang may sili.',
      },
      en: {
        alt: 'Platter of steamed red crabs and garlic butter shrimp',
        summary:
          'Our celebration platter, made for sharing. Fresh mud crabs are steamed with ginger and lemongrass, then piled high with shrimp tossed in garlic butter, a squeeze of calamansi and a touch of chili. Best eaten with your hands.',
        story: [
          'Inspired by the boodle fights of family reunions, this platter arrives at the table ready to be shared by the whole barkada.',
          'Our seafood is bought each morning, so the platter is limited. Ask your server what came in fresh today.',
        ],
        ingredients: ['Mud crabs', 'Tiger prawns', 'Garlic butter', 'Ginger', 'Lemongrass', 'Calamansi', 'Siling labuyo'],
        pairsWith: 'Garlic rice and our house spiced vinegar.',
      },
    },
  },
  {
    id: 'bangus-sinigang',
    name: 'Bangus Sinigang',
    category: 'seafood',
    signature: true,
    photo: 'sinigang',
    copy: {
      fil: {
        alt: 'Mangkok ng maasim na sabaw ng sampalok na may bangus, kamatis at gulay',
        summary:
          'Ginhawa sa isang mangkok. Malambot na tiyan ng bangus na pinakuluan sa maasim at malinamnam na sabaw ng sampalok, kasama ng kamatis, sibuyas, labanos, okra, sitaw at kangkong, at nilagyan ng siling haba para sa banayad na anghang.',
        story: [
          'Ang sinigang ang sabaw ng maulang hapon at tanghalian tuwing Linggo. Ginagawa namin ang pampaasim mula sa sariwang sampalok at hindi sa pulbos, kaya bawat mangkok ay parang galing sa kusina ni lola.',
          'Sabihin lang kung gaano kaasim ang gusto ninyo. Ikalulugod naming iayon ito sa inyong panlasa.',
        ],
        ingredients: ['Bangus', 'Sariwang sampalok', 'Kamatis', 'Labanos', 'Okra', 'Sitaw', 'Kangkong', 'Siling haba'],
        pairsWith: 'Mainit na kanin at patis na may dinikdik na sili.',
      },
      en: {
        alt: 'Bowl of sour tamarind soup with milkfish, tomatoes and greens',
        summary:
          'Comfort in a bowl. Tender milkfish belly simmered in a bright, sour tamarind broth with tomatoes, onions, radish, okra, string beans and kangkong, finished with long green chilies for a gentle warmth.',
        story: [
          'Sinigang is the soup of rainy afternoons and Sunday lunches. We make our souring base from fresh tamarind pods rather than a powder mix, so every bowl tastes like it came from a lola’s kitchen.',
          'Tell us how sour you like it. We are happy to adjust.',
        ],
        ingredients: ['Milkfish (bangus)', 'Fresh tamarind', 'Tomato', 'Radish', 'Okra', 'String beans', 'Kangkong', 'Long green chili'],
        pairsWith: 'Steamed rice and a side of fish sauce with crushed chili.',
      },
    },
  },
  {
    id: 'fried-bangus',
    name: 'Fried Bangus',
    category: 'seafood',
    copy: {
      fil: {
        alt: 'Binuklat at malutong na pritong bangus sa asul na plato na may perehil',
        summary:
          'Paboritong almusal ng mga Pilipino na inihahain namin buong araw. Ang bangus na walang tinik ay binuklat, ibinabad sa bawang, suka at dinurog na paminta, saka piniprito hanggang maging ginintuan at malutong sa labas habang makatas sa loob.',
        story: [
          'Gumagamit kami ng bangus na walang tinik mula sa Dagupan, kaya masisiyahan kayo sa bawat kagat nang hindi namimili ng tinik.',
          'I-order ito bilang silog kasama ng sinangag at pritong itlog, o mag-isa bilang malutong na kapares ng sinigang.',
        ],
        ingredients: ['Bangus na walang tinik', 'Bawang', 'Sukang tubo', 'Dinurog na paminta', 'Asin'],
        pairsWith: 'Sinangag, pritong itlog at atsarang papaya.',
      },
      en: {
        alt: 'Butterflied crispy fried milkfish on a blue plate with parsley',
        summary:
          'A Filipino breakfast favorite we serve all day. Boneless milkfish is butterflied, marinated in garlic, vinegar and cracked pepper, then fried until golden and crisp on the outside while staying juicy within.',
        story: [
          'We use deboned bangus from Dagupan, so you can enjoy every bite without picking through the bones.',
          'Order it as a silog with garlic rice and a fried egg, or on its own as a crispy partner to sinigang.',
        ],
        ingredients: ['Boneless milkfish', 'Garlic', 'Cane vinegar', 'Cracked black pepper', 'Sea salt'],
        pairsWith: 'Garlic rice, a sunny-side-up egg and pickled papaya atchara.',
      },
    },
  },
  {
    id: 'kinilaw',
    name: 'Kinilaw na Tanigue',
    category: 'seafood',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Sariwa, malinis at malamig sa panlasa. Ang hiniwang tanigue ay binababad sa sukang niyog at kalamansi bago mismo ihain, saka hinahaluan ng luya, pulang sibuyas, pipino at siling labuyo. Kumikinis ang labas ng isda dahil sa asim, habang nananatiling malambot at manamis-namis ang loob.',
        story: [
          'Isa ang kinilaw sa pinakamatandang paraan ng paghahanda ng isda sa ating kapuluan, lalo na sa Visayas at Mindanao, kung saan ginagawa ito sa bangka o sa dalampasigan gamit ang bagong huli.',
          'Gumagawa lang kami nito kapag sapat ang sariwa ng tanigue. Humingi ng kaunting gata kung gusto ninyo itong mas malinamnam, gaya ng ginagawa ng maraming pamilya sa Mindanao.',
        ],
        ingredients: [
          'Tanigue',
          'Sukang niyog',
          'Kalamansi',
          'Luya',
          'Pulang sibuyas',
          'Pipino',
          'Siling labuyo',
        ],
        pairsWith: 'Malutong na lechon kawali at malamig na buko juice.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Bright, clean and cool. Cubes of fresh tanigue are cured just before serving in coconut vinegar and calamansi, then tossed with ginger, red onion, cucumber and siling labuyo. The acid firms the fish while the center stays soft, sweet and almost silky.',
        story: [
          'Kinilaw is one of the oldest ways of preparing fish in the islands, especially in the Visayas and Mindanao, where it is made on the boat or by the shore with whatever was just caught.',
          'We only make it when the tanigue is fresh enough to eat this way. Ask for a splash of coconut milk if you like it creamier, the way many Mindanao families do.',
        ],
        ingredients: [
          'Tanigue (Spanish mackerel)',
          'Coconut vinegar',
          'Calamansi',
          'Ginger',
          'Red onion',
          'Cucumber',
          'Siling labuyo',
        ],
        pairsWith: 'Crispy lechon kawali and a cold glass of buko juice.',
      },
    },
  },
  {
    id: 'ginataang-hipon',
    name: 'Ginataang Hipon',
    category: 'seafood',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Matatabang hipon na niluto sa sariwang gata kasama ng bawang, luya at sibuyas, pati na kalabasa at sitaw. Lumalapot ang sarsa, bahagyang tumatamis dahil sa kalabasa at kumukulay-kahel dahil sa ulo ng hipon, na may banayad na anghang mula sa siling haba.',
        story: [
          'Ang ibig sabihin ng ginataan ay niluto sa gata, at bawat probinsiyang malapit sa dagat ay may sariling bersiyon. Ang sa amin ay ang niluluto ng aming pamilya tuwing maganda ang hipon sa palengke.',
          'Niluluto namin ang hipon nang may ulo dahil doon nanggagaling ang karamihan ng lasa. Humingi lang ng dagdag na siling labuyo kung gusto ninyo ng mas maanghang.',
        ],
        ingredients: [
          'Hipon',
          'Gata ng niyog',
          'Kalabasa',
          'Sitaw',
          'Bawang',
          'Luya',
          'Siling haba',
        ],
        pairsWith: 'Mainit na kanin at ginisang ampalaya sa gilid.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Plump shrimp simmered in fresh coconut milk with garlic, ginger and onion, along with chunks of kalabasa and string beans. The sauce turns rich, a little sweet from the squash and orange from the shrimp heads, with a slow warmth from long green chilies.',
        story: [
          'Ginataan simply means cooked in coconut milk, and every coastal province has its own version. Ours is the one our family made whenever the shrimp at the market looked especially good.',
          'We cook the shrimp with their heads on, because that is where most of the flavor lives. Ask for extra siling labuyo if you like more heat.',
        ],
        ingredients: [
          'Shrimp',
          'Coconut milk',
          'Kalabasa squash',
          'String beans',
          'Garlic',
          'Ginger',
          'Long green chili',
        ],
        pairsWith: 'Steamed rice and a side of ginisang ampalaya.',
      },
    },
  },
];
