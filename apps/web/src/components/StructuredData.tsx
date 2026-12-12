import { useMenu } from '../ui/menu';
import { categories } from '../data/categories';
import { absoluteUrl, SITE_URL } from '../data/site';
import { DAY_NAMES, restaurant } from '@lutong-bahay/shared/restaurant';


/** schema.org Restaurant data so search engines can show hours, address and menu. */
export function StructuredData() {
  const { dishesIn, status } = useMenu();
  const a = restaurant.address;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: restaurant.name,
    description: 'Deliciously prepared, home-cooked Filipino food.',
    servesCuisine: 'Filipino',
    email: restaurant.email,
    telephone: restaurant.phone,
    url: `${SITE_URL}/`,
    image: absoluteUrl('/og-image.jpg'),
    acceptsReservations: true,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    openingHoursSpecification: restaurant.hours.flatMap((h, i) =>
      h ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_NAMES[i], opens: h.open, closes: h.close }] : [],
    ),
    sameAs: Object.values(restaurant.social),
    // The menu only once it has loaded: never a list of empty sections while the API is slow or down.
    ...(status === 'ready' && {
      hasMenu: {
        '@type': 'Menu',
        url: absoluteUrl('/menu'),
        hasMenuSection: categories.map((c) => ({
          '@type': 'MenuSection',
          name: c.name.en,
          url: absoluteUrl(`/menu/${c.id}`),
          hasMenuItem: dishesIn(c.id).map((d) => ({ '@type': 'MenuItem', name: d.name, description: d.copy.en.summary })),
        })),
      },
    }),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
