import type { DishSeed } from './types.ts';

/** pork dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const pork: DishSeed[] = [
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
];
