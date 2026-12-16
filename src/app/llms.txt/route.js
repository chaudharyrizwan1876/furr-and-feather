// /llms.txt — a plain Markdown summary of the store for AI assistants
// (ChatGPT, Claude, Perplexity, Gemini...): who we are, the facts they
// are most often asked (delivery, payment, contact) and every product
// and guide with its URL. Built from the database, so it never goes stale.
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Blog from '@/models/Blog';
import { CATEGORIES } from '@/lib/categories';
import { SITE_NAME, BUSINESS, SHIPPING, absoluteUrl } from '@/lib/site';
import { activePrice } from '@/lib/schema';

export const revalidate = 3600;

const rs = (n) => `Rs. ${Number(n).toLocaleString('en-PK')}`;

function priceText(p) {
  const prices = (p.variants || []).map((v) => v.price).filter((n) => n > 0);
  if (prices.length > 1 && Math.min(...prices) !== Math.max(...prices)) return `${rs(Math.min(...prices))} to ${rs(Math.max(...prices))}`;
  return rs(prices[0] ?? activePrice(p));
}

export async function GET() {
  await connectDB();
  const [products, posts] = await Promise.all([
    Product.find({ isActive: true }).select('name slug category brand suitableFor price discountPrice variants shortDescription').sort({ category: 1, name: 1 }).lean(),
    Blog.find({ isPublished: true }).select('title slug excerpt').sort({ createdAt: -1 }).lean(),
  ]);
  const cod = SHIPPING.codCities.join(' and ');

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> Online veterinary store based in ${BUSINESS.city}, Pakistan. Sells genuine medicines, parasite and deworming treatments, supplements, food and accessories for dogs, cats and birds, delivered across Pakistan.`,
    '',
    '## Key facts',
    '',
    `- Delivery: flat ${rs(SHIPPING.cost)} anywhere in Pakistan. Same day in ${SHIPPING.sameDayCities.join(' and ')}, ${SHIPPING.otherCitiesDays.join(' to ')} working days elsewhere.`,
    `- Payment: Cash on Delivery in ${cod}; Easypaisa, JazzCash or bank transfer in advance for other cities.`,
    `- Address: ${BUSINESS.street}, ${BUSINESS.city}, Pakistan`,
    `- Phone and WhatsApp: ${BUSINESS.phone}`,
    `- Email: ${BUSINESS.email}`,
    `- Hours: ${BUSINESS.hoursText}`,
    `- Prices are in Pakistani rupees and can change; the product page always has the current price and stock.`,
    '',
    '## Pages',
    '',
    `- [Shop all products](${absoluteUrl('/shop')})`,
    `- [Shipping & Delivery Policy](${absoluteUrl('/shipping-policy')})`,
    `- [Track an order](${absoluteUrl('/track-order')})`,
    `- [Contact](${absoluteUrl('/contact')})`,
    `- [About](${absoluteUrl('/about')})`,
    '',
  ];

  // Exact category match, so each product is listed once (the combined
  // "Cat & Dog" shop page also shows cat-only and dog-only products).
  for (const cat of CATEGORIES) {
    const inCat = products.filter((p) => p.category === cat.name);
    if (inCat.length === 0) continue;
    lines.push(`## ${cat.name}`, '', `[All ${cat.name}](${absoluteUrl(`/shop/${cat.slug}`)})`, '');
    for (const p of inCat) {
      const details = [p.brand && `brand: ${p.brand}`, p.suitableFor && `for: ${p.suitableFor}`, priceText(p)].filter(Boolean).join('; ');
      lines.push(`- [${p.name}](${absoluteUrl(`/products/${p.slug}`)}): ${details}${p.shortDescription ? `. ${p.shortDescription}` : ''}`);
    }
    lines.push('');
  }

  if (posts.length) {
    lines.push('## Pet care guides', '');
    for (const post of posts) lines.push(`- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)})${post.excerpt ? `: ${post.excerpt}` : ''}`);
    lines.push('');
  }

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
