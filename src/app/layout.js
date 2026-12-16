import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from '@/lib/site';
import { siteGraph } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import './globals.css';

// Cached for 5 minutes — avoids a DB round trip on every single request
// across the whole site, while still staying reasonably fresh.
export const revalidate = 300;

async function getCategoriesInStock() {
  try {
    await connectDB();
    const categoriesInStock = await Product.distinct('category', { isActive: true });
    return categoriesInStock;
  } catch {
    return null; // Fall back to showing all categories if the DB call fails
  }
}

export const metadata = {
  // Basic
  title: {
    default: `${SITE_NAME} | Veterinary Medicines & Pet Care in Pakistan`,
    template: `%s | ${SITE_NAME}`, // Pages will inject their own title here
  },
  description: "Pakistan's trusted veterinary online store. Genuine medicines, supplements, pet food and accessories for dogs, cats and birds. Cash on Delivery across Rawalpindi, Islamabad and all of Pakistan.",
  keywords: [
    'veterinary medicines pakistan', 'pet medicines online', 'dog medicines pakistan',
    'cat medicines pakistan', 'bird medicines', 'bravecto pakistan', 'nexgard pakistan',
    'pet care rawalpindi', 'veterinary store islamabad', 'pet food pakistan',
    'deworming medicine dogs', 'cat deworming', 'pet supplements pakistan',
    'furr feathers hospital', 'online pet store pakistan', 'cod pet medicines',
  ],

  // No canonical here: a canonical set in the root layout is inherited by
  // every page that doesn't set its own, which told Google that /shop,
  // /about, /blog... were copies of the home page. Each page sets its own.
  metadataBase: new URL(SITE_URL),

  // Open Graph (Facebook, WhatsApp sharing)
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Veterinary Medicines & Pet Care in Pakistan`,
    description: "Pakistan's trusted veterinary online store. Genuine medicines, supplements & pet food. COD available.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Furr & Feather's Hospital, Pakistan's Trusted Pet Care Store",
      },
    ],
  },

  // Twitter Card
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | Pet Medicines Pakistan`,
    description: 'Genuine pet medicines, supplements & food. COD Rawalpindi & Islamabad.',
    images: [DEFAULT_OG_IMAGE],
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // Verification (Google Search Console)
  verification: {
    google: '2pw4hs1NHQ5XbPMcwnEbWjWNnS5KWnw1bB-hgwTWZF0',
  },

  // Pinterest domain verification
  other: {
    'p:domain_verify': '5931a1f8e7b29a0ac9226686ddc64417',
  },

  // Favicon/icons — src/app/icon.png is picked up automatically by Next.js
  // (its file-naming convention), so no manual "icons" entry is needed here.

  // App/PWA
  manifest: '/manifest.json',
  applicationName: SITE_NAME,
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#2F7D3A',
};

export default async function RootLayout({ children }) {
  const categoriesInStock = await getCategoriesInStock();

  return (
    <html lang="en">
      <body>
        {/* Business + website graph: name, address, phone, hours, logo */}
        <JsonLd data={siteGraph()} />
        <Toaster position="top-right" />
        <Navbar />
        {children}
        <Footer categoriesInStock={categoriesInStock} />
      </body>
    </html>
  );
}
