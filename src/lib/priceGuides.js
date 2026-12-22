// Pages that target "… price in Pakistan" searches. The price rows are built
// from the live products, so a price changed in the admin panel shows up on
// these pages by itself and the text never disagrees with the shop.
import { activePrice } from '@/lib/schema';
import { SHIPPING } from '@/lib/site';

const CAT_FOOD = ['Cats', 'Adult Cats', 'Kittens'];
const DOG_FOOD = ['Dogs', 'Adult Dogs', 'Puppies'];

// Blog posts (by slug) that show a live price list above the article.
// Supplements are also filed under "Pet Food" but are marked "Dogs & Cats",
// so matching on suitableFor keeps them out of the food lists.
export const BLOG_PRICE_GUIDES = {
  'best-cat-food-pakistan': {
    heading: 'Cat Food Price in Pakistan: Current Price List',
    intro: 'These are the current prices of every cat food in our store, from the lowest price to the highest.',
    suitableFor: CAT_FOOD,
    shopLabel: 'Cat Food',
  },
  'best-dog-food-pakistan-sensitive-stomach-guide': {
    heading: 'Dog Food Price in Pakistan: Current Price List',
    intro: 'These are the current prices of every dog food in our store, from the lowest price to the highest.',
    suitableFor: DOG_FOOD,
    shopLabel: 'Dog Food',
  },
};

export const guideFilter = (guide) => ({ isActive: true, category: 'Pet Food', suitableFor: { $in: guide.suitableFor } });

export const rupees = (n) => `Rs. ${Math.round(n).toLocaleString('en-PK')}`;

// One row per pack size: "3kg pack" and "3 kg pack" both become "3 kg".
// Products without a listed weight show their unit and no per-kg price.
export function priceRows(products) {
  return products
    .flatMap((p) => {
      const packs = p.variants?.length ? p.variants : [{ label: p.unit || 'Pack', price: activePrice(p), stock: p.stock }];
      return packs.map((pack) => {
        const kg = Number(/(\d+(?:\.\d+)?)\s*kg/i.exec(pack.label)?.[1]) || null;
        return {
          key: `${p.slug}-${pack.label}`,
          name: p.name.trim(),
          slug: p.slug,
          suitableFor: p.suitableFor || '',
          size: kg ? `${kg} kg` : pack.label,
          kg,
          price: pack.price,
          perKg: kg ? pack.price / kg : null,
          inStock: pack.stock > 0,
        };
      });
    })
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
}

// "1.5 kg packs cost Rs. 3,900, 2 kg packs cost Rs. 4,250 and …"
function pricesBySize(rows) {
  const sizes = new Map();
  rows.filter((r) => r.kg).forEach((r) => sizes.set(r.kg, [...(sizes.get(r.kg) || []), r.price]));
  const parts = [...sizes].sort(([a], [b]) => a - b).map(([kg, prices]) => {
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    return `${kg} kg packs cost ${low === high ? rupees(low) : `${rupees(low)} to ${rupees(high)}`}`;
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
}

// Brand pages (by slug) with their own search-focused title, text and FAQs.
// Any brand not listed here keeps the standard "<Brand> Products" page.
export const BRAND_GUIDES = {
  reflex: {
    title: 'Reflex Cat Food Price in Pakistan',
    description: 'Current Reflex and Reflex Plus cat food prices in Pakistan for kittens, adults, urinary care and hairball control. Cash on Delivery in Rawalpindi & Islamabad.',
    intro: [
      'Reflex is an imported dry cat food brand from Türkiye. We stock the standard Reflex range for kittens and adult cats, and the Reflex Plus range, which also includes special formulas for urinary care and hairball control.',
      'The table shows the current price of every Reflex pack in our store. The price per kg makes it easy to see which size gives you the most food for your money.',
    ],
    guide: { href: '/blog/best-cat-food-pakistan', label: 'Compare Reflex with other cat food brands in Pakistan' },
    faqs: (rows) => {
      const bySize = pricesBySize(rows);
      const cheapest = rows.filter((r) => r.perKg).sort((a, b) => a.perKg - b.perKg)[0];
      return [
        bySize && {
          q: 'What is the price of Reflex cat food in Pakistan?',
          a: `At Furr & Feather's Hospital, ${bySize}. The price depends on the formula and the pack size.`,
        },
        cheapest && {
          q: 'Which Reflex pack size is the best value?',
          a: `The ${cheapest.size} pack has the lowest price per kg, at about ${rupees(cheapest.perKg)} per kg. Buy a size your cat can finish while it is still fresh, and keep the bag sealed in a cool, dry place.`,
        },
        {
          q: 'Which Reflex food is right for my cat?',
          a: 'Choose a kitten formula for cats under 12 months and an adult formula after that. Reflex Plus Hairball Care suits cats that often bring up hairballs, and Reflex Plus Urinary Care supports urinary health. A cat that strains or cannot pass urine needs a vet the same day, not a change of food.',
        },
        {
          q: 'How much Reflex should I feed my cat each day?',
          a: 'Most adult cats of about 4 kg need roughly 50 to 70 grams of dry food a day, split into two or more meals. Follow the feeding chart on the bag for your cat\'s weight and always keep fresh water available.',
        },
        {
          q: 'Do you deliver Reflex cat food outside Rawalpindi and Islamabad?',
          a: `Yes, we deliver across Pakistan for a flat Rs. ${SHIPPING.cost}. Other cities usually take ${SHIPPING.otherCitiesDays.join(' to ')} working days with advance payment. Cash on Delivery is available in ${SHIPPING.codCities.join(' and ')}.`,
        },
      ].filter(Boolean);
    },
  },
};
