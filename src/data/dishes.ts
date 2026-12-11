import type { Lang } from '../i18n/LanguageContext';
import { CATEGORY_IDS, type CategoryId } from './categories';
import { creditFor } from './photoCredits';

// Every dish photo lives in src/assets/images/dishes/<photo>.webp and is picked up automatically.
const photos = import.meta.glob<string>('../assets/images/dishes/*.webp', { eager: true, import: 'default' });
const photoUrl = (name: string): string | undefined => photos[`../assets/images/dishes/${name}.webp`];

export interface DishCopy {
  alt: string;
  /** Shown in the dish row (about four lines). */
  summary: string;
  /** Extra paragraphs shown in the "More on this Dish" dialog. */
  story: string[];
  ingredients: string[];
  pairsWith: string;
}

interface DishData {
  id: string;
  /** Dish names are the same in both languages. */
  name: string;
  category: CategoryId;
  /** The most popular dish of its category: shown as a big row on the home page. One per category. */
  signature?: boolean;
  /** Photo file name without extension, when it differs from the id. */
  photo?: string;
  copy: Record<Lang, DishCopy>;
}

export interface Dish extends DishData {
  /** Resolved photo URL; undefined when no photo has been added yet. */
  image?: string;
}

const dishData: DishData[] = [
  {
    id: 'adobo',
    name: 'Classic Adobo',
    category: 'pork',
    photo: 'adobo',
    copy: {
      fil: {
        alt: 'Makintab na adobong baboy na may dahon ng laurel sa puting mangkok',
        summary:
          'Ang putaheng inaangkin ng bawat pamilyang Pilipino. Dahan-dahang nilaga ang liempo at manok sa sukang tubo, toyo, dinikdik na bawang, dahon ng laurel at buong paminta hanggang ang sarsa ay maging maitim, makintab at bahagyang malagkit.',
        story: [
          'Sinusunod ng aming adobo ang resipeng kinalakihan namin: walang shortcut, walang asukal, at maraming pasensiya. Pinapaksiw muna sa mahinang apoy ang karne para lumambot ang asim ng suka at matunaw ang bawang sa sarsa.',
          'Tinatapos namin ang bawat kaldero sa pagpapalapot ng sarsa hanggang kumapit ito sa bawat piraso, saka binubudburan ng piniritong bawang bago ihain.',
        ],
        ingredients: ['Liempo', 'Hita ng manok', 'Sukang tubo', 'Toyo', 'Bawang', 'Dahon ng laurel', 'Buong paminta'],
        pairsWith: 'Mainit na kanin at malamig na katas ng kalamansi.',
      },
      en: {
        alt: 'Glossy braised pork adobo with bay leaves in a white bowl',
        summary:
          'The dish every Filipino family claims as their own. Pork belly and chicken are slow-braised in cane vinegar, soy sauce, crushed garlic, bay leaf and whole peppercorns until the sauce turns dark, glossy and just a little sticky.',
        story: [
          'Our adobo follows the recipe we grew up with: no shortcuts, no sugar, and plenty of patience. The meat is browned first, then left to simmer low and slow so the vinegar mellows and the garlic melts into the sauce.',
          'We finish each pot by reducing the sauce until it clings to every piece, then fry a handful of garlic chips to scatter on top just before serving.',
        ],
        ingredients: ['Pork belly', 'Chicken thigh', 'Cane vinegar', 'Soy sauce', 'Garlic', 'Bay leaf', 'Black peppercorns'],
        pairsWith: 'Steamed jasmine rice and a cold glass of calamansi juice.',
      },
    },
  },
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
    id: 'beef-bulalo',
    name: 'Beef Bulalo',
    category: 'beef',
    photo: 'bulalo',
    copy: {
      fil: {
        alt: 'Sabaw ng bulalo na may mais, petsay at repolyo',
        summary:
          'Sabaw ng kenchi at utak ng buto na matagal na pinakuluan, mula sa kabundukan ng Batangas. Ilang oras sa kalan ang nagbibigay ng malinaw at malinamnam na sabaw, na inihahain kasama ng matamis na mais, petsay, repolyo at patatas.',
        story: [
          'Maaga pa lang ay nakasalang na ang aming kaldero ng bulalo, at buong araw naming tinatanggalan ng bula ang sabaw, kaya nananatili itong malinaw at malasa.',
          'Huwag kalimutan ang utak ng buto. Ilagay ito sa kanin na may kaunting patis. Pang-dalawa hanggang tatlong tao.',
        ],
        ingredients: ['Kenchi ng baka', 'Utak ng buto', 'Matamis na mais', 'Petsay', 'Repolyo', 'Patatas', 'Buong paminta'],
        pairsWith: 'Mainit na kanin at patis na may kalamansi.',
      },
      en: {
        alt: 'Beef shank soup with corn on the cob, pechay and cabbage',
        summary:
          'A slow-simmered beef shank and bone marrow soup from the highlands of Batangas. Hours on the stove give a clear, deeply savory broth, served with sweet corn, pechay, cabbage and potatoes.',
        story: [
          'Our bulalo pot goes on early in the morning and is skimmed by hand throughout the day, which is what keeps the broth so clean and rich.',
          'Do not leave the marrow behind. Scoop it onto your rice with a drop of fish sauce. Serves two to three.',
        ],
        ingredients: ['Beef shank', 'Bone marrow', 'Sweet corn', 'Pechay', 'Cabbage', 'Potato', 'Peppercorns'],
        pairsWith: 'Steamed rice and patis with calamansi.',
      },
    },
  },
  {
    id: 'beef-kare-kare',
    name: 'Beef Kare-Kare',
    category: 'beef',
    signature: true,
    photo: 'kare-kare',
    copy: {
      fil: {
        alt: 'Kare-kare sa kahoy na mangkok na may sarsang mani at pechay',
        summary:
          'Buntot at kenchi ng baka na pinalambot hanggang humiwalay sa buto, inihalo sa malapot na sarsa ng inihaw na mani at binusang bigas, at inihahain kasama ng talong, sitaw at pechay. Isang kutsarang ginisang bagoong sa gilid ang bumubuo sa lahat.',
        story: [
          'Kami mismo ang nag-iihaw at gumigiling ng mani at bigas para sa sarsa. Mas matagal, pero walang de-garapon na makapapantay rito.',
          'Nasa gilid ang bagoong para matimpla ninyo ang bawat subo ayon sa inyong panlasa.',
        ],
        ingredients: ['Buntot ng baka', 'Kenchi ng baka', 'Inihaw na mani', 'Binusang bigas', 'Atsuete', 'Talong', 'Pechay', 'Bagoong'],
        pairsWith: 'Mainit na kanin. Wala nang ibang kailangan.',
      },
      en: {
        alt: 'Beef kare-kare in a wooden bowl with peanut sauce and bok choy',
        summary:
          'Oxtail and beef simmered until fall-apart tender, folded into a velvety sauce of roasted peanuts and toasted rice, then served with eggplant, string beans and bok choy. A spoon of sautéed shrimp paste on the side brings it all together.',
        story: [
          'We roast and grind our own peanuts and rice for the sauce. It takes longer, but nothing from a jar comes close.',
          'The bagoong is served on the side so you can season each bite exactly how you like it.',
        ],
        ingredients: ['Oxtail', 'Beef shank', 'Roasted peanuts', 'Toasted rice', 'Annatto', 'Eggplant', 'Bok choy', 'Bagoong'],
        pairsWith: 'Steamed rice. Nothing else needed.',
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
    id: 'pork-dinuguan',
    name: 'Pork Dinuguan',
    category: 'pork',
    photo: 'dinuguan',
    copy: {
      fil: {
        alt: 'Maitim at malinamnam na dinuguan na may siling haba sa ibabaw',
        summary:
          'Isang malasa at matapang na ulam na minamahal sa buong kapuluan. Malambot na baboy na niluto sa malapot at maitim na sarsa ng dugo ng baboy, suka, bawang at sibuyas, saka nilagyan ng siling haba para sa banayad na anghang. Malinamnam at nakagugulat na malumanay.',
        story: [
          'Ang dinuguan ang madalas na kinakabahang subukan ng mga tao, pero pagkatapos ay hindi na nila maiwasang orderin ito. Ang sa amin ay makinis, maasim-asim at balanse, at hindi malansa.',
          'Nakaugaliang kainin ito kasama ng malambot at matamis na puto, na ginagawa namin nang sariwa tuwing umaga.',
        ],
        ingredients: ['Kasim ng baboy', 'Dugo ng baboy', 'Sukang tubo', 'Bawang', 'Sibuyas', 'Siling haba'],
        pairsWith: 'Bagong lutong puto o mainit na kanin.',
      },
      en: {
        alt: 'Dark savory pork stew topped with a long green chili',
        summary:
          'A bold, savory stew loved across the islands. Tender pork is simmered in a rich, dark sauce of pork blood, vinegar, garlic and onion, then topped with long green chilies for gentle heat. Deeply flavorful and surprisingly mellow.',
        story: [
          'Dinuguan is often the dish people are nervous to try and then can never stop ordering. Ours is smooth, tangy and well balanced, never metallic.',
          'Traditionally it is eaten with soft, sweet puto rice cakes, and we make ours fresh every morning.',
        ],
        ingredients: ['Pork shoulder', 'Pork blood', 'Cane vinegar', 'Garlic', 'Onion', 'Long green chili'],
        pairsWith: 'Freshly steamed puto or plain rice.',
      },
    },
  },
  {
    id: 'pinakbet',
    name: 'Pinakbet',
    category: 'vegetables',
    signature: true,
    copy: {
      fil: {
        alt: 'Pinakbet na may kalabasa, okra, ampalaya at hipon sa puting mangkok',
        summary:
          'Isang masustansiyang gulayan mula sa Ilocos. Ang kalabasa, ampalaya, okra, talong at sitaw ay dahan-dahang niluto kasama ng hipon at kaunting ginisang bagoong hanggang lumambot at mapuno ng linamnam, tamis at bahagyang pait.',
        story: [
          'Ang pinakbet ay mula sa salitang Ilokanong "pinakebbet", na ang ibig sabihin ay kinulubot, dahil sa dahan-dahang paglambot ng mga gulay sa sarili nitong katas.',
          'Pinananatili naming malambot pero buo ang mga gulay para manatili ang hugis at lasa ng bawat isa. Maaari ring humiling ng bersiyong walang hipon para sa mga vegetarian.',
        ],
        ingredients: ['Kalabasa', 'Ampalaya', 'Okra', 'Talong', 'Sitaw', 'Hipon', 'Bagoong'],
        pairsWith: 'Pritong bangus o malutong na baboy, kasama ng mainit na kanin.',
      },
      en: {
        alt: 'Vegetable stew of squash, okra, bitter melon and shrimp in a white bowl',
        summary:
          'A hearty vegetable stew from the Ilocos region. Squash, bitter melon, okra, eggplant and string beans are gently braised with shrimp and a little sautéed shrimp paste until tender and full of savory, sweet and slightly bitter notes.',
        story: [
          'Pinakbet comes from the word "pinakebbet", meaning shriveled, after how the vegetables slowly soften in their own juices.',
          'We keep the vegetables just tender so each one holds its shape and flavor. Ask for a vegetarian version without the shrimp.',
        ],
        ingredients: ['Kalabasa squash', 'Ampalaya', 'Okra', 'Eggplant', 'String beans', 'Shrimp', 'Bagoong'],
        pairsWith: 'Fried bangus or crispy pork, with steamed rice.',
      },
    },
  },
  {
    id: 'tortang-talong',
    name: 'Tortang Talong',
    category: 'vegetables',
    photo: 'torta',
    copy: {
      fil: {
        alt: 'Tortang talong sa puting plato',
        summary:
          'Simple, mausok at nakabubusog. Inihaw ang buong talong sa apoy hanggang lumambot, binalatan, pinitpit gamit ang tinidor, saka isinawsaw sa tinimplahang itlog at piniprito hanggang maging ginintuan ang gilid.',
        story: [
          'Ito ang kauna-unahang putaheng niluto namin nang magkasama, at ito pa rin ang pinakanagpapaalala sa amin ng tahanan.',
          'Gawin itong mas nakabubusog sa pagdagdag ng giniling: ginisang giniling na baboy na may bawang, sibuyas at kamatis, na inihalo sa itlog.',
        ],
        ingredients: ['Talong', 'Free-range na itlog', 'Bawang', 'Sibuyas', 'Asin', 'Paminta'],
        pairsWith: 'Banana ketchup at mainit na kanin.',
      },
      en: {
        alt: 'Grilled eggplant omelettes on a white plate',
        summary:
          'Simple, smoky and satisfying. Whole eggplants are charred over an open flame until soft, peeled, flattened with a fork, then dipped in seasoned egg and pan-fried until golden at the edges.',
        story: [
          'This was the first dish we ever cooked together, and it is still the one that reminds us most of home.',
          'Make it heartier by adding giniling: sautéed ground pork with garlic, onion and tomato, folded into the egg.',
        ],
        ingredients: ['Eggplant', 'Free-range eggs', 'Garlic', 'Onion', 'Sea salt', 'Black pepper'],
        pairsWith: 'Banana ketchup and steamed rice.',
      },
    },
  },
  // ---- Starter menu additions ----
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
  {
    id: 'beef-tapa',
    name: 'Beef Tapa',
    category: 'beef',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Maninipis na hiwa ng baka na ibinabad nang dalawang araw sa toyo, sukang tubo, bawang, asukal na pula at paminta, saka piniprito hanggang mag-caramelize ang gilid. Matamis, maalat at bahagyang maasim, at may tamang kunat na nagpapakitang gawang-kamay ito.',
        story: [
          'Nagsimula ang tapa bilang paraan ng pag-iimbak ng karne sa pagpapatuyo at pag-aasin. Ngayon, kilala ito bilang bida ng tapsilog, ang almusal na makikita sa bawat karinderya.',
          'Kami mismo ang naghihiwa at nagbababad ng aming baka nang paunti-unti. I-order ito bilang tapsilog kasama ng sinangag at pritong itlog, anumang oras ng araw.',
        ],
        ingredients: [
          'Sirloin ng baka',
          'Toyo',
          'Sukang tubo',
          'Bawang',
          'Asukal na pula',
          'Paminta',
        ],
        pairsWith: 'Sinangag, pritong itlog at sukang may sili na sawsawan.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Thin slices of beef cured for two days in soy sauce, cane vinegar, garlic, brown sugar and black pepper, then pan-fried until the edges caramelize. Sweet, salty and a little tangy, with enough chew to remind you it was made by hand.',
        story: [
          'Tapa started as a way to preserve meat by drying and salting it. Today it is best known as the heart of tapsilog, the breakfast plate found in every carinderia.',
          'We slice and cure our own beef in small batches. Order it as tapsilog with garlic rice and a fried egg, any time of the day.',
        ],
        ingredients: [
          'Beef sirloin',
          'Soy sauce',
          'Cane vinegar',
          'Garlic',
          'Brown sugar',
          'Black pepper',
        ],
        pairsWith: 'Sinangag, a fried egg and spiced vinegar for dipping.',
      },
    },
  },
  {
    id: 'bistek-tagalog',
    name: 'Bistek Tagalog',
    category: 'beef',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Maninipis na hiwa ng baka na ibinabad sa toyo, kalamansi at maraming paminta, mabilis na pinaso sa kawali, saka saglit na pinakuluan sa sarili nitong pinagbabaran. Tinatapos ito sa maraming hiniwang sibuyas na lumalambot sa sarsa, kaya maalat, maasim at malinamnam ang bawat subo.',
        story: [
          'Galing ang pangalan sa salitang Espanyol na "bistec", o beefsteak, pero ang toyo at kalamansi ang nagpapa-Pilipino rito. Isa ito sa madalas na ulam sa bahay namin noong bata pa kami.',
          'Niluluto lang namin ang sibuyas hanggang kumintab, para may kaunting lutong pa rin ito. Laging may sobrang sarsa, at para iyon sa inyong kanin.',
        ],
        ingredients: [
          'Sirloin ng baka',
          'Toyo',
          'Kalamansi',
          'Puting sibuyas',
          'Bawang',
          'Paminta',
        ],
        pairsWith: 'Mainit na kanin at isang mangkok ng tinolang manok.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Thinly sliced beef marinated in soy sauce, calamansi and plenty of black pepper, seared quickly, then simmered briefly in its marinade. It is finished with a pile of onion rings that soften into the sauce, leaving it salty, sour and deeply savory.',
        story: [
          'The name comes from the Spanish "bistec", or beefsteak, but the soy and calamansi make it entirely Filipino. It was a weeknight regular in our house growing up.',
          'We cook the onions only until they turn glossy, so they keep a little bite. There is always extra sauce, which is meant for your rice.',
        ],
        ingredients: [
          'Beef sirloin',
          'Soy sauce',
          'Calamansi',
          'White onion',
          'Garlic',
          'Black pepper',
        ],
        pairsWith: 'Steamed rice and a bowl of tinolang manok.',
      },
    },
  },
  {
    id: 'beef-caldereta',
    name: 'Beef Caldereta',
    category: 'beef',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Kenchi at laman ng baka na ilang oras na pinalambot sa tomato sauce kasama ng bawang, sibuyas at dahon ng laurel, saka pinalapot ng liver spread at nilagyan ng patatas, karot, bell pepper at berdeng olibo. Malasa, bahagyang maasim, may banayad na anghang mula sa siling labuyo at tinunaw na keso.',
        story: [
          'Galing ang pangalang caldereta sa salitang Espanyol na "caldera", o kaldero. Sa Batangas, karaniwang kambing ang ginagamit dito, at matagal na itong bida sa mga pista at handaan ng pamilya.',
          'Gaya ng karamihan sa mga nilaga, mas masarap ito kinabukasan, kaya isang araw bago pa namin ito niluluto. Sabihin lang kung gusto ninyo itong mas banayad o mas maanghang.',
        ],
        ingredients: [
          'Laman ng baka',
          'Tomato sauce',
          'Liver spread',
          'Patatas',
          'Karot',
          'Bell pepper',
          'Berdeng olibo',
          'Keso',
        ],
        pairsWith: 'Mainit na kanin at isang baso ng katas ng kalamansi.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Beef chuck braised for hours in tomato sauce with garlic, onion and bay leaf, then thickened with liver spread and finished with potatoes, carrots, bell peppers and green olives. Rich, a little tangy, with a slow heat from siling labuyo and a melt of cheese.',
        story: [
          'Caldereta takes its name from the Spanish "caldera", or cauldron. In Batangas it is traditionally made with goat, and it has long been a fixture at fiestas and family gatherings.',
          'Like most stews, it tastes even better the next day, so we make ours a day ahead. Tell us if you want it milder or spicier.',
        ],
        ingredients: [
          'Beef chuck',
          'Tomato sauce',
          'Liver spread',
          'Potato',
          'Carrot',
          'Bell pepper',
          'Green olives',
          'Cheddar cheese',
        ],
        pairsWith: 'Steamed rice and a glass of calamansi juice.',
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
  {
    id: 'pork-sisig',
    name: 'Pork Sisig',
    category: 'pork',
    signature: true,
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang tanyag na sizzling na baboy ng Pampanga. Pinalalambot sa pagpapakulo ang maskara at tainga ng baboy, iniihaw sa uling, saka tinatadtad nang pino kasama ng atay ng manok, pulang sibuyas, kalamansi at siling labuyo. Dumarating itong sumisirit sa mainit na plato, malutong sa gilid, maasim-asim at malinamnam.',
        story: [
          'Mula ang sisig sa Angeles City sa Pampanga, kung saan ginawang isa sa pinakamamahal na ulam ng bansa ang mga tirang inihaw na baboy. Doon din sumikat ang sizzling plate noong dekada sitenta.',
          'Kapampangan ang paraan ng aming sisig, kaya walang mayonnaise. Humingi ng hilaw na itlog sa ibabaw kung gusto ninyo, at haluin ito habang mainit pa ang plato.',
        ],
        ingredients: [
          'Maskara at tainga ng baboy',
          'Atay ng manok',
          'Pulang sibuyas',
          'Kalamansi',
          'Siling labuyo',
          'Toyo',
          'Paminta',
        ],
        pairsWith: 'Sinangag at dagdag na kalamansi.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Pampanga’s famous sizzling pork. Pig’s face and ears are boiled until tender, grilled over charcoal, then chopped fine with chicken liver, red onion, calamansi and siling labuyo. It arrives crackling on a hot plate, crisp at the edges, tangy and rich.',
        story: [
          'Sisig comes from Angeles City in Pampanga, where cooks turned grilled pork scraps into one of the country’s best-loved dishes. The sizzling plate became popular there in the 1970s.',
          'Our sisig is made the Kapampangan way, without mayonnaise. Ask for a raw egg on top if you like, and stir it in while the plate is still hot.',
        ],
        ingredients: [
          'Pig’s face and ears',
          'Chicken liver',
          'Red onion',
          'Calamansi',
          'Siling labuyo',
          'Soy sauce',
          'Black pepper',
        ],
        pairsWith: 'Garlic rice and a squeeze of extra calamansi.',
      },
    },
  },
  {
    id: 'lechon-kawali',
    name: 'Lechon Kawali',
    category: 'pork',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Liempong pinakuluan kasama ng bawang, dahon ng laurel at buong paminta hanggang lumambot, pinatutuyo magdamag, saka piniprito sa maraming mantika hanggang pumutok-putok at lumutong ang balat. Malutong sa ibabaw, makatas sa ilalim, at pinakamasarap na may matapang na sawsawan.',
        story: [
          'Nasa lechon kawali ang lutong ng balat ng buong lechon nang hindi na kailangan ng litson, kaya paborito ito tuwing tanghalian ng Linggo sa bahay. Ang kawali ang pinagpiprituhan dito.',
          'Inihahain namin ito na may dalawang sawsawan: ang aming lutong-bahay na sarsang atay at sukang may bawang at sili. Karamihan sa aming suki ay gumagamit ng pareho.',
        ],
        ingredients: [
          'Liempo',
          'Bawang',
          'Dahon ng laurel',
          'Buong paminta',
          'Asin',
          'Sarsang atay',
          'Sukang may sili',
        ],
        pairsWith: 'Mainit na kanin at isang mangkok ng laing o pinakbet.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Pork belly simmered with garlic, bay leaf and peppercorns until tender, left to dry overnight, then deep-fried until the skin puffs and shatters. The result is crackling on top, juicy underneath, and best eaten with a sharp dipping sauce on the side.',
        story: [
          'Lechon kawali gives you the crisp skin of a whole roast pig without the pit, which is why it is a favorite for Sunday lunch at home. Kawali is the wok it is fried in.',
          'We serve it with two sauces: our house liver sauce and a spiced vinegar with garlic and chili. Most regulars use both.',
        ],
        ingredients: [
          'Pork belly',
          'Garlic',
          'Bay leaf',
          'Black peppercorns',
          'Sea salt',
          'Liver sauce',
          'Spiced vinegar',
        ],
        pairsWith: 'Steamed rice and a bowl of laing or pinakbet.',
      },
    },
  },
  {
    id: 'lumpiang-shanghai',
    name: 'Lumpiang Shanghai',
    category: 'pork',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Maninipis na lumpia na may palamang giniling na baboy, karot, sibuyas, bawang at kaunting itlog, mahigpit na binalot sa lumpia wrapper at piniprito hanggang maging ginintuan at malutong. Kasya ang bawat piraso sa dalawang kagat, at bihira itong magtagal sa mesa.',
        story: [
          'Dumating ang lumpia sa Pilipinas kasama ng mga mangangalakal at naninirahang Tsino, at ang bersiyong Shanghai ang naging hindi puwedeng mawala sa bawat birthday at handaan.',
          'Isa-isa naming binabalot ng kamay tuwing umaga. Umorder ng isang plato para sa mesa, at isawsaw sa aming sweet chili sauce habang mainit at malutong pa.',
        ],
        ingredients: [
          'Giniling na baboy',
          'Karot',
          'Sibuyas',
          'Bawang',
          'Itlog',
          'Lumpia wrapper',
          'Sweet chili sauce',
        ],
        pairsWith: 'Sweet chili sauce at isang plato ng pancit canton.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Slim spring rolls filled with ground pork, carrot, onion, garlic and a little egg, wrapped tight in thin lumpia wrappers and fried until golden and crackly. Each roll is small enough to finish in two bites, and they rarely last long on the table.',
        story: [
          'Lumpia came to the Philippines with Chinese traders and settlers, and the Shanghai version became the must-have at every Filipino birthday and handaan.',
          'We roll every piece by hand each morning. Order a plate for the table and dip them in our sweet chili sauce while they are still crackling hot.',
        ],
        ingredients: [
          'Ground pork',
          'Carrot',
          'Onion',
          'Garlic',
          'Egg',
          'Lumpia wrapper',
          'Sweet chili sauce',
        ],
        pairsWith: 'Sweet chili sauce and a plate of pancit canton.',
      },
    },
  },
  {
    id: 'laing',
    name: 'Laing',
    category: 'vegetables',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang ipinagmamalaking gulay ng Bicol. Dahan-dahang niluluto ang tuyong dahon ng gabi sa gata kasama ng luya, bawang, tanglad, bagoong at kaunting baboy hanggang matunaw ang dahon sa gata at lumitaw ang mantika nito. Malinamnam, malasa sa lupa at may banayad na anghang mula sa siling labuyo.',
        story: [
          'Mula ang laing sa Bicol, kung saan halos lahat ng ulam ay may gata at sili. Dahan-dahan nila itong niluluto sa mahinang apoy, at hindi hinahalo hangga’t hindi pa lumalambot ang dahon.',
          'Niluluto namin ito hanggang lumapot at halos matuyo, gaya ng sa Bicol. Puwede rin itong i-order nang walang baboy.',
        ],
        ingredients: [
          'Tuyong dahon ng gabi',
          'Gata ng niyog',
          'Liempo',
          'Bagoong',
          'Luya',
          'Tanglad',
          'Siling labuyo',
        ],
        pairsWith: 'Mainit na kanin at malutong na lechon kawali o pritong isda.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Bicol’s great vegetable dish. Dried taro leaves are simmered slowly in coconut milk with ginger, garlic, lemongrass, shrimp paste and bits of pork until the leaves melt into the cream and the oil starts to separate. Rich, earthy and gently spicy from siling labuyo.',
        story: [
          'Laing comes from the Bicol region, where coconut milk and chili go into almost everything. Families there cook it low and slow, and they never stir it before the leaves have softened.',
          'We cook it until it is thick and almost dry, the way it is made in Bicol. Ask for it without pork if you prefer.',
        ],
        ingredients: [
          'Dried taro leaves',
          'Coconut milk',
          'Pork belly',
          'Shrimp paste',
          'Ginger',
          'Lemongrass',
          'Siling labuyo',
        ],
        pairsWith: 'Steamed rice and crispy lechon kawali or fried fish.',
      },
    },
  },
  {
    id: 'ginisang-ampalaya',
    name: 'Ginisang Ampalaya',
    category: 'vegetables',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Maninipis na hiwa ng ampalaya na inasnan at piniga para mabawasan ang pait, saka mabilis na ginisa sa bawang, sibuyas at hinog na kamatis. Tinatapos namin ito sa binating itlog na inihahalo sa huling sandali, kaya napapantayan ng malambot at malasang itlog ang pait.',
        story: [
          'Lahat ng batang Pilipino ay sinasabihang kumain ng ampalaya dahil mabuti ito sa katawan. Ito ang bersiyong kadalasang nagpapabago sa isip nila, at ganito ito niluluto ng aming nanay.',
          'Hindi namin pinalalambot nang husto ang ampalaya para manatili itong berde at malutong. Dagdagan ng hipon o giniling na baboy kung gusto ninyo ng mas nakabubusog.',
        ],
        ingredients: [
          'Ampalaya',
          'Itlog',
          'Kamatis',
          'Bawang',
          'Sibuyas',
          'Patis',
        ],
        pairsWith: 'Mainit na kanin at pritong bangus o beef tapa.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Thinly sliced bitter melon, salted and squeezed to tame its bite, then sautéed quickly with garlic, onion and ripe tomatoes. We finish it with beaten egg folded through at the last minute, so the bitterness is balanced by soft, savory curds.',
        story: [
          'Every Filipino child is told to eat their ampalaya because it is good for them. This is the version that usually wins them over, and it is how our mother cooked it.',
          'We keep the ampalaya just tender so it stays green and has some crunch. Add sautéed shrimp or ground pork if you want it heartier.',
        ],
        ingredients: [
          'Ampalaya',
          'Egg',
          'Tomato',
          'Garlic',
          'Onion',
          'Fish sauce',
        ],
        pairsWith: 'Steamed rice and fried bangus or beef tapa.',
      },
    },
  },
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
  {
    id: 'sagot-gulaman',
    name: 'Sago\'t Gulaman',
    category: 'drinks',
    signature: true,
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Ang klasikong malamig na inumin sa kalye. Lumulutang ang malambot na sago at hiniwang gulaman sa arnibal ng asukal na pula na may bango ng pandan at banilya, at binubuhos sa maraming yelo. Matamis, malasang karamelo at nakapapawi ng uhaw sa mainit na araw.',
        story: [
          'Ibinebenta ang sago’t gulaman sa malalaking garapon sa mga tindahan at sa labas ng paaralan sa buong bansa, at matagal na itong pampalamig ng mga Pilipino pagkatapos ng klase o trabaho.',
          'Ginagawa namin ang arnibal mula sa muscovado, at sariwang niluluto ang sago at gulaman araw-araw. Sabihin lang kung gusto ninyo itong hindi gaanong matamis.',
        ],
        ingredients: [
          'Sago',
          'Gulaman',
          'Muscovado',
          'Dahon ng pandan',
          'Banilya',
          'Yelo',
        ],
        pairsWith: 'Pancit palabok, turon o alinman sa aming mga prito.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'The classic cold drink of Filipino streets. Chewy tapioca pearls and cubes of gulaman jelly float in a brown sugar syrup scented with pandan and vanilla, poured over plenty of ice. Sweet, caramel-like and refreshing on a hot day.',
        story: [
          'Sago’t gulaman is sold from big jugs at stalls and school gates all over the country, and it has cooled down generations of Filipinos after class or work.',
          'We make our arnibal from muscovado sugar and cook the sago and gulaman fresh each day. Ask for it less sweet if you prefer.',
        ],
        ingredients: [
          'Tapioca pearls (sago)',
          'Gulaman jelly',
          'Muscovado sugar',
          'Pandan leaf',
          'Vanilla',
          'Ice',
        ],
        pairsWith: 'Pancit palabok, turon or any of our fried dishes.',
      },
    },
  },
  {
    id: 'calamansi-juice',
    name: 'Calamansi Juice',
    category: 'drinks',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Bagong pigang kalamansi na hinaluan ng malamig na tubig at magaan na arnibal ng asukal na tubo, saka ibinuhos sa yelo. Maasim, mabango at sakto lang ang tamis, at ito ang pinakamainam na pantanggal-umay sa malalasa at mamantikang ulam.',
        story: [
          'Tumutubo ang kalamansi sa mga bakuran sa buong Pilipinas, at isang pitsel ng katas nito ang madalas ihanda ng mga lola kapag may inuubo o kapag sobrang init ng hapon.',
          'Mano-mano naming pinipiga ang kalamansi sa bawat order. Puwede rin itong ihain nang mainit na may pulot, na lalong masarap tuwing tag-ulan.',
        ],
        ingredients: [
          'Sariwang kalamansi',
          'Arnibal',
          'Malamig na tubig',
          'Yelo',
        ],
        pairsWith: 'Adobo, lechon kawali o pork sisig.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Freshly squeezed calamansi stirred with cold water and a light syrup of cane sugar, poured over ice. Sharp, fragrant and only as sweet as it needs to be, it cuts through rich, fatty dishes like nothing else on our menu.',
        story: [
          'Calamansi grows in backyards all over the Philippines, and a pitcher of its juice is what many lolas reach for when someone has a cough or a hot afternoon to get through.',
          'We squeeze the calamansi by hand for every order. It can also be served hot with honey, which is especially good on rainy days.',
        ],
        ingredients: [
          'Fresh calamansi',
          'Cane sugar syrup',
          'Cold water',
          'Ice',
        ],
        pairsWith: 'Adobo, lechon kawali or pork sisig.',
      },
    },
  },
  {
    id: 'buko-juice',
    name: 'Buko Juice',
    category: 'drinks',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Tubig ng batang niyog na ibinuhos sa yelo kasama ng malalambot na hiwa ng laman ng buko. Magaan, bahagyang matamis at may kaunting linamnam ng niyog, at walang anumang idinagdag. Ito ang pinakapreskong inumin namin at bagay sa halos lahat ng ulam.',
        story: [
          'Sa probinsiya, iniinom ang buko diretso sa bao, binubuksan gamit ang itak sa tabi mismo ng kalsada. Ito ang sagot ng Pilipino sa mainit at maalinsangang araw.',
          'Tuwing umaga namin binubuksan ang aming mga buko, at inihahain ang katas hanggang maubos. Humingi ng kaunting gatas at asukal kung gusto ninyo itong gaya ng sa ilang tindahan sa Maynila.',
        ],
        ingredients: [
          'Tubig ng buko',
          'Laman ng buko',
          'Yelo',
          'Gatas at asukal (opsiyonal)',
        ],
        pairsWith: 'Kinilaw na tanigue o chicken inasal.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'The water of young green coconuts, poured over ice with tender strips of the soft coconut meat. Naturally light, faintly sweet and a little nutty, with nothing added. It is the most refreshing thing we serve and goes with almost anything.',
        story: [
          'In the provinces, buko is drunk straight from the shell, cut open with a bolo right by the roadside. It is the Filipino answer to a hot, humid day.',
          'We open our coconuts every morning and serve the juice until it runs out. Ask for a little milk and sugar if you like it the way some Manila stalls make it.',
        ],
        ingredients: [
          'Young coconut water',
          'Young coconut meat',
          'Ice',
          'Milk and sugar (optional)',
        ],
        pairsWith: 'Kinilaw na tanigue or chicken inasal.',
      },
    },
  },
  {
    id: 'mango-shake',
    name: 'Mango Shake',
    category: 'drinks',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Hinog na manggang kalabaw na binlend sa dinurog na yelo at kaunting gatas hanggang lumapot, kuminis at maging maputlang ginto. Ang mangga na ang bahala sa lasa: matamis, mabango at hindi mahibla, kaya kaunting asukal lang ang idinadagdag namin kapag kailangan.',
        story: [
          'Ang manggang kalabaw ang pambansang prutas ng Pilipinas at kilala sa tamis nito, lalo na mula sa Guimaras at Zambales. Sa mango shake madalas unang natitikman ito ng mga bisita.',
          'Hinog na ang mga mangga pagbili namin at ginagamit namin ito sa loob ng ilang araw. Humingi ng walang gatas kung gusto ninyo ng mas magaan na shake.',
        ],
        ingredients: [
          'Hinog na manggang kalabaw',
          'Dinurog na yelo',
          'Sariwang gatas',
          'Asukal na tubo',
        ],
        pairsWith: 'Chicken inasal o isang plato ng lumpiang shanghai.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'Ripe Philippine carabao mangoes blended with crushed ice and a little milk until thick, smooth and pale gold. The mangoes do most of the work: they are sweet, fragrant and low in fiber, so we add only a touch of sugar when the fruit needs it.',
        story: [
          'The carabao mango is the Philippines’ national fruit, prized for its sweetness, and Guimaras and Zambales are among the provinces best known for it. A mango shake is how many visitors first taste one.',
          'We buy our mangoes ripe and use them within days. Ask for it without milk for a lighter, icier shake.',
        ],
        ingredients: [
          'Ripe carabao mango',
          'Crushed ice',
          'Fresh milk',
          'Cane sugar',
        ],
        pairsWith: 'Chicken inasal or a plate of lumpiang shanghai.',
      },
    },
  },
  {
    id: 'salabat',
    name: 'Salabat',
    category: 'drinks',
    copy: {
      fil: {
        alt: '', // filled from the photo credits
        summary:
          'Mainit na tsaang luya na ginagawa sa pagpapakulo ng maraming hiniwa at pinitpit na sariwang luya, at pinatatamis ng muscovado. Nakapagpapainit ng katawan, maanghang sa lalamunan at banayad ang tamis, at puwedeng lagyan ng kalamansi para mas presko.',
        story: [
          'Ang salabat ang ginagawa ng mga magulang na Pilipino kapag masakit ang lalamunan o malamig ang umaga, at ito ang inuming kasama ng bibingka at puto bumbong sa labas ng simbahan tuwing Simbang Gabi.',
          'Matagal naming pinakukuluan ang aming salabat para tumapang ang luya. Humingi ng pulot sa halip na asukal, o ng kalamansi sa gilid.',
        ],
        ingredients: [
          'Sariwang luya',
          'Muscovado',
          'Tubig',
          'Kalamansi',
          'Pulot',
        ],
        pairsWith: 'Isang mainit na hiwa ng bibingka o ube halaya.',
      },
      en: {
        alt: '', // filled from the photo credits
        summary:
          'A hot ginger tea made by simmering plenty of sliced, bruised fresh ginger in water and sweetening it with muscovado sugar. It is warming, spicy at the back of the throat and gently sweet, with a squeeze of calamansi if you want it bright.',
        story: [
          'Salabat is what Filipino parents make for sore throats and cold mornings, and it is the drink sold beside bibingka and puto bumbong outside churches during Simbang Gabi.',
          'We simmer ours for a long time so the ginger is strong. Ask for honey instead of sugar, or a slice of calamansi on the side.',
        ],
        ingredients: [
          'Fresh ginger',
          'Muscovado sugar',
          'Water',
          'Calamansi',
          'Honey',
        ],
        pairsWith: 'A warm slice of bibingka or ube halaya.',
      },
    },
  },
];

const categoryOrder = (d: DishData) => CATEGORY_IDS.indexOf(d.category);

/** All dishes, grouped in menu category order (stable within a category). */
export const dishes: Dish[] = dishData
  .map((d) => {
    const photo = d.photo ?? d.id;
    // Commons photos carry their own alt text (it describes that exact photo); fall back to the dish name.
    const credit = creditFor(photo);
    const withAlt = (lang: Lang, alt: string | undefined): DishCopy => ({
      ...d.copy[lang],
      alt: d.copy[lang].alt || alt || d.name,
    });
    return {
      ...d,
      image: photoUrl(photo),
      copy: { en: withAlt('en', credit?.altEn), fil: withAlt('fil', credit?.altFil) },
    };
  })
  .sort((a, b) => categoryOrder(a) - categoryOrder(b));

export const dishesIn = (category: CategoryId) => dishes.filter((d) => d.category === category);

/** One signature dish per category, in category order. */
export const signatureDishes = dishes.filter((d) => d.signature);
