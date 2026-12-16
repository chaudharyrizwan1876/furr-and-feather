// JSON-LD builders shared by every page. Entities point at each other by
// "@id" (the product's seller is the business, the website's publisher is
// the business), so Google and AI assistants read them as one connected
// graph instead of unrelated fragments.
import { SITE_URL, SITE_NAME, LOGO, DEFAULT_OG_IMAGE, BUSINESS, SHIPPING, absoluteUrl } from '@/lib/site';
import { PRODUCT_FAQS } from '@/lib/faqs';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationSchema() {
  return {
    '@type': ['PetStore', 'LocalBusiness'],
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: ['Furr and Feathers', 'Furr & Feathers'],
    url: `${SITE_URL}/`,
    logo: absoluteUrl(LOGO),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: "Online veterinary store in Rawalpindi selling genuine medicines, supplements, food and accessories for dogs, cats and birds, with delivery across Pakistan.",
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: 'Rs. 250 - Rs. 30,000',
    currenciesAccepted: 'PKR',
    paymentAccepted: 'Cash on Delivery, Easypaisa, JazzCash, Bank Transfer',
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.street,
      addressLocality: BUSINESS.city,
      addressCountry: BUSINESS.country,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: BUSINESS.opens,
      closes: BUSINESS.closes,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: BUSINESS.phone,
      email: BUSINESS.email,
      availableLanguage: ['English', 'Urdu'],
      areaServed: 'PK',
    },
    areaServed: BUSINESS.areaServed,
    ...(BUSINESS.sameAs.length > 0 && { sameAs: BUSINESS.sameAs }),
  };
}

// Gives the site name shown in Google results ("Furr & Feather's Hospital"
// instead of the bare domain).
export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'Furr and Feathers',
    url: `${SITE_URL}/`,
    inLanguage: 'en-PK',
    publisher: { '@id': ORG_ID },
  };
}

export function siteGraph() {
  return { '@context': 'https://schema.org', '@graph': [organizationSchema(), websiteSchema()] };
}

export function activePrice(product) {
  return product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price;
}

const shippingDetails = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: SHIPPING.cost, currency: 'PKR' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: SHIPPING.otherCitiesDays[1], unitCode: 'DAY' },
  },
};

export function productSchema(product, { aggregateRating = true } = {}) {
  const url = absoluteUrl(`/products/${product.slug}`);
  const variants = (product.variants || []).filter((v) => v.price > 0);
  const inStock = (variants.length ? variants.some((v) => v.stock > 0) : product.stock > 0);
  const offerBase = {
    url,
    priceCurrency: 'PKR',
    availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@id': ORG_ID },
    shippingDetails,
  };
  const prices = variants.map((v) => v.price);
  const offers = variants.length > 1
    ? { '@type': 'AggregateOffer', ...offerBase, lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: variants.length }
    : { '@type': 'Offer', ...offerBase, price: variants.length === 1 ? variants[0].price : activePrice(product) };

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    url,
    description: product.description || product.shortDescription || '',
    image: product.images?.length ? product.images : [absoluteUrl(DEFAULT_OG_IMAGE)],
    sku: product.sku || String(product._id),
    category: product.category,
    brand: { '@type': 'Brand', name: product.brand || SITE_NAME },
    ...(product.suitableFor && { audience: { '@type': 'Audience', audienceType: product.suitableFor } }),
    offers,
    ...(aggregateRating && product.numReviews > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.numReviews,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };
}

// The same questions are rendered visibly on the product page (Google only
// accepts FAQ markup for content the visitor can actually read).
export function faqSchema(faqs = PRODUCT_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(path) })),
  };
}

// A category or brand page: says "this page is a list of these products",
// which search engines and AI assistants use to understand the catalogue.
export function collectionSchema({ name, description, path, products }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(`/products/${p.slug}`),
        name: p.name,
      })),
    },
  };
}
