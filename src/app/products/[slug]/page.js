import Link from 'next/link';
import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Review from '@/models/Review';
import Blog from '@/models/Blog';
import { toPlain } from '@/lib/serialize';
import { productSchema, faqSchema, breadcrumbSchema } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import { categoryUrl } from '@/lib/categories';
import BackButton from '@/components/BackButton';
import ProductView from '@/components/ProductView';

// Cache each product page for 60 seconds instead of hitting the database on
// every single visit — stock/price edits still show up within a minute.
export const revalidate = 60;

// Reverse of the blog's BLOG_TO_PRODUCT_CATEGORY map — used to surface the
// blog posts most relevant to the product a visitor is currently viewing.
const PRODUCT_CATEGORY_TO_BLOG_CATEGORY = {
  'Dog Medicines': 'Dog Care',
  'Cat Medicines': 'Cat Care',
  'Bird Medicines': 'Bird Care',
  'Pet Food': 'Cat Care',
};

async function getProductData(slug) {
  await connectDB();
  const productDoc = await Product.findOne({ slug, isActive: true }).lean();
  if (!productDoc) return null;

  const product = toPlain(productDoc);

  const relatedDocs = await Product.find({ category: product.category, isActive: true, _id: { $ne: product._id } })
    .limit(4)
    .lean();
  const relatedProducts = toPlain(relatedDocs);

  const reviewDocs = await Review.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 }).lean();
  const reviews = toPlain(reviewDocs);

  const blogCategory = PRODUCT_CATEGORY_TO_BLOG_CATEGORY[product.category];
  const blogFilter = blogCategory ? { isPublished: true, category: blogCategory } : { isPublished: true };
  let relatedPostDocs = await Blog.find(blogFilter).sort({ createdAt: -1 }).limit(2).select('title slug excerpt image').lean();
  if (relatedPostDocs.length === 0 && blogCategory) {
    relatedPostDocs = await Blog.find({ isPublished: true }).sort({ createdAt: -1 }).limit(2).select('title slug excerpt image').lean();
  }
  const relatedPosts = toPlain(relatedPostDocs);

  return { product, relatedProducts, reviews, relatedPosts };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const data = await getProductData(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts, reviews, relatedPosts } = data;
  const crumbs = breadcrumbSchema([
    ['Home', '/'],
    ['Shop', '/shop'],
    [product.category, categoryUrl(product.category)],
    [product.name, `/products/${product.slug}`],
  ]);

  return (
    <div style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      {/* Structured data: product (price, stock, shipping), FAQ and breadcrumb */}
      <JsonLd data={productSchema(product)} />
      <JsonLd data={faqSchema()} />
      <JsonLd data={crumbs} />

      {/* Breadcrumb */}
      <div style={{ backgroundColor: 'white', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <BackButton fallback="/shop" />
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', overflowX: 'auto', whiteSpace: 'nowrap' }}>
            <Link href="/" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Home</Link>
            {' → '}
            <Link href="/shop" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Shop</Link>
            {' → '}
            <Link href={categoryUrl(product.category)} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{product.category}</Link>
            {' → '}
            <span>{product.name}</span>
          </div>
        </div>
      </div>

      <ProductView product={product} relatedProducts={relatedProducts} reviews={reviews} relatedPosts={relatedPosts} />
    </div>
  );
}
