import type { DishSeed } from './types.ts';

/** drinks dishes. Starting content; at most one may have `signature: true` (shown on the home page). */
export const drinks: DishSeed[] = [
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
