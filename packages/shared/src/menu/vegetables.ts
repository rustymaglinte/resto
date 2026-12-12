import type { DishSeed } from './types.ts';

/** vegetables dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const vegetables: DishSeed[] = [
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
];
