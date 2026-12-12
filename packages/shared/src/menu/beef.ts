import type { DishSeed } from './types.ts';

/** beef dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const beef: DishSeed[] = [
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
];
