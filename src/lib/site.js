// Single place for the domain and the business details. Every page, the
// structured data, the sitemap and llms.txt read from here, so the name,
// address and phone (NAP) are always the same everywhere. Search engines
// and AI assistants trust a business more when these never disagree.

// The live site answers on www (the bare domain 308-redirects to it), so
// canonical URLs must use www too, or every canonical points at a redirect.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.furrandfeathers.com').replace(/\/+$/, '');
export const SITE_NAME = "Furr & Feather's Hospital";

// Fallback social-preview image — used wherever a page doesn't have its own
// image (e.g. a product/blog post with no uploaded photo).
export const DEFAULT_OG_IMAGE = '/petsss.png';
export const LOGO = '/logo.png';

export const BUSINESS = {
  phone: '+923295780676',
  phoneLocal: '0329 5780676',
  whatsapp: '923295780676', // for wa.me links: country code + number, no +
  email: 'info@furrandfeathers.com',
  street: 'Chandni Chowk, Murree Road',
  city: 'Rawalpindi',
  country: 'PK',
  opens: '10:00',
  closes: '22:00',
  hoursText: '10:00 AM - 10:00 PM, every day',
  areaServed: ['Rawalpindi', 'Islamabad', 'Pakistan'],
  // Public profile URLs (Facebook, Instagram, Google Business Profile...).
  // Add each one here once it exists: they become footer links and the
  // schema "sameAs", which ties the brand's profiles together for Google
  // and AI assistants. Leave empty rather than linking to "#".
  sameAs: [],
};

// The veterinarian behind the store. Named authorship is a strong trust
// signal for pet-health content, for Google and for AI assistants alike.
export const VET = { name: 'Dr. Hashim' };

// Blog posts saved with the old placeholder author ("Admin", or none) are
// shown as written by the vet.
export const authorName = (author) => (!author || author.trim().toLowerCase() === 'admin' ? VET.name : author.trim());

export const SHIPPING = {
  cost: 300, // PKR, flat
  codCities: ['Rawalpindi', 'Islamabad'],
  sameDayCities: ['Rawalpindi', 'Islamabad'],
  otherCitiesDays: [2, 5],
};

export const whatsappLink = (text) =>
  `https://wa.me/${BUSINESS.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const absoluteUrl = (path = '/') => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`);
