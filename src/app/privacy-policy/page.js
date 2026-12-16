import { BUSINESS, SITE_NAME } from '@/lib/site';
import { breadcrumbSchema } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';

export const metadata = {
  title: 'Privacy Policy',
  description: `What information ${SITE_NAME} collects when you order or create an account, why, and how to ask us to change or delete it.`,
  alternates: { canonical: '/privacy-policy' },
};

const box = { backgroundColor: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '20px' };
const h2 = { fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '10px' };
const p = { fontSize: '15px', lineHeight: '1.8', color: 'var(--text)', marginBottom: '8px' };

// Describes only what the site's code actually collects and where it goes.
// Update it whenever a new form, tracker or service is added.
export default function PrivacyPolicyPage() {
  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      <JsonLd data={breadcrumbSchema([['Home', '/'], ['Privacy Policy', '/privacy-policy']])} />
      <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '24px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: '800' }}>Privacy Policy</h1>
      </div>
      <div className="container" style={{ padding: '32px 20px', maxWidth: '820px' }}>
        <section style={box}>
          <h2 style={h2}>What we collect</h2>
          <p style={p}>When you place an order: your name, phone number, delivery address, city, optional email and notes, the products you ordered, and the payment screenshot you upload.</p>
          <p style={p}>When you create an account: your name, email, optional phone number and your password, which is stored only in encrypted (hashed) form.</p>
          <p style={p}>When you write a review: the name and review you submit.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Why we use it</h2>
          <p style={p}>Only to confirm, deliver and track your orders, to verify payments, to show your order history when you are signed in, and to contact you about your order.</p>
          <p style={p}>We do not sell your information.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Cookies and your browser</h2>
          <p style={p}>A sign-in cookie keeps you logged in to your account. Your cart is saved in your own browser so it is still there when you come back.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Services we use</h2>
          <p style={p}>Our website is hosted by Vercel, order and account data is kept in a MongoDB database, and uploaded images (product photos and payment screenshots) are stored with Cloudinary.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Your choices</h2>
          <p style={p}>
            To see, correct or delete your information, email <a href={`mailto:${BUSINESS.email}`} style={{ color: 'var(--primary)' }}>{BUSINESS.email}</a>{' '}
            or call <a href={`tel:${BUSINESS.phone}`} style={{ color: 'var(--primary)' }}>{BUSINESS.phoneLocal}</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
