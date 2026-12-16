import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import { toPlain } from '@/lib/serialize';
import { getCategoryBySlug, categoryDbFilter, categoryIntro } from '@/lib/categories';
import { SITE_URL } from '@/lib/site';
import ShopView from '@/components/ShopView';
import JsonLd from '@/components/JsonLd';
import { breadcrumbSchema, collectionSchema } from '@/lib/schema';

// Cache each category page for 60 seconds instead of hitting the database on
// every single visit — new/edited products still show up within a minute.
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) {
    return { title: 'Category Not Found' };
  }

  const title = `${cat.name} in Pakistan: Genuine Products, COD Available`;
  const description = categoryIntro(cat.name);

  // If this category currently has no stock, keep the page out of Google's
  // index — an empty category page is thin content that tends to get
  // flagged as a Soft 404, and it's already excluded from the sitemap and
  // from internal navigation, so this is just a second layer of protection.
  await connectDB();
  const inStockCount = await Product.countDocuments({ isActive: true, category: categoryDbFilter(cat.name) });
  const robots = inStockCount === 0 ? { index: false, follow: true } : undefined;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/shop/${cat.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/shop/${cat.slug}`, type: 'website' },
    ...(robots && { robots }),
  };
}

async function getProducts(categoryName) {
  await connectDB();
  const products = await Product.find({ isActive: true, category: categoryDbFilter(categoryName) })
    .sort({ createdAt: -1 })
    .lean();
  return toPlain(products);
}

export default async function ShopCategoryPage({ params, searchParams }) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const sp = await searchParams;
  const featured = sp?.featured === 'true';

  const products = await getProducts(cat.name);

  const crumbs = breadcrumbSchema([['Home', '/'], ['Shop', '/shop'], [cat.name, `/shop/${cat.slug}`]]);
  const collection = collectionSchema({ name: cat.name, description: categoryIntro(cat.name), path: `/shop/${cat.slug}`, products });

  return (
    <>
      <JsonLd data={crumbs} />
      <JsonLd data={collection} />
      <ShopView initialProducts={products} initialCategory={cat.name} initialFeatured={featured} intro={categoryIntro(cat.name)} />
    </>
  );
}
