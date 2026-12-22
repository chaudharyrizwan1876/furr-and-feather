import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import { toPlain } from '@/lib/serialize';
import { slugify } from '@/lib/slugify';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';
import PriceTable from '@/components/PriceTable';
import { breadcrumbSchema, collectionSchema, faqSchema } from '@/lib/schema';
import { BRAND_GUIDES, priceRows } from '@/lib/priceGuides';

// Cache each brand page for 60 seconds instead of hitting the database on
// every single visit.
export const revalidate = 60;

async function getBrandProducts(slug) {
  await connectDB();
  const allProducts = toPlain(await Product.find({ isActive: true }).sort({ createdAt: -1 }).lean());
  const matched = allProducts.filter((p) => p.brand && slugify(p.brand) === slug);
  if (matched.length === 0) return null;
  return { products: matched, brandName: matched[0].brand };
}

export default async function BrandPage({ params }) {
  const { slug } = await params;
  const data = await getBrandProducts(slug);

  if (!data) {
    notFound();
  }

  const { products, brandName } = data;
  const guide = BRAND_GUIDES[slug];
  const heading = guide?.title || `${brandName} Products in Pakistan`;
  const rows = guide ? priceRows(products) : [];
  const faqs = guide ? guide.faqs(rows) : [];

  const crumbs = breadcrumbSchema([['Home', '/'], ['Shop', '/shop'], [brandName, `/brand/${slug}`]]);
  const collection = collectionSchema({ name: heading, description: guide?.description || `Genuine ${brandName} products available in Pakistan.`, path: `/brand/${slug}`, products });

  return (
    <div style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      <JsonLd data={crumbs} />
      <JsonLd data={collection} />
      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
      {/* Page Header */}
      <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '30px 16px' }}>
        <div className="container">
          <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'white', textDecoration: 'none', fontSize: '13px', fontWeight: '600', marginBottom: '10px', opacity: 0.9 }}>
            <FiArrowLeft size={15} /> Back to Shop
          </Link>
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: '800', marginBottom: '4px' }}>{heading}</h1>
          <p style={{ opacity: 0.85, fontSize: '13px' }}>{products.length} genuine {brandName} product{products.length !== 1 ? 's' : ''} available, Cash on Delivery in Rawalpindi & Islamabad</p>
        </div>
      </div>

      <div className="container" style={{ padding: '24px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>

        {guide && (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px 20px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginTop: '28px' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '12px' }}>{brandName} Price List</h2>
            {guide.intro.map((text) => (
              <p key={text} style={{ fontSize: '15px', lineHeight: '1.8', color: 'var(--text)', marginBottom: '14px' }}>{text}</p>
            ))}
            <PriceTable rows={rows} caption={heading} />
            <p style={{ margin: '14px 0 28px', fontSize: '15px' }}>
              <Link href={guide.guide.href} style={{ color: 'var(--primary)', fontWeight: '600' }}>{guide.guide.label}</Link>
            </p>

            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '12px' }}>Frequently Asked Questions</h2>
            {faqs.map(({ q, a }) => (
              <details key={q} style={{ borderTop: '1px solid var(--border)', padding: '12px 0' }}>
                <summary style={{ cursor: 'pointer', fontWeight: '600', fontSize: '15px', color: 'var(--text)' }}>{q}</summary>
                <p style={{ marginTop: '8px', color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '14px' }}>{a}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
