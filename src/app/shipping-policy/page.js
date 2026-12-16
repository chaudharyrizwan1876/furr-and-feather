import Link from 'next/link';
import { BUSINESS, SHIPPING, whatsappLink } from '@/lib/site';
import { breadcrumbSchema } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';

export const metadata = {
  title: 'Shipping & Delivery Policy',
  description: `Delivery across Pakistan for a flat Rs. ${SHIPPING.cost}. Same-day delivery and Cash on Delivery in Rawalpindi and Islamabad, 2 to 5 working days to other cities.`,
  alternates: { canonical: '/shipping-policy' },
};

const box = { backgroundColor: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '20px' };
const h2 = { fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '10px' };
const p = { fontSize: '15px', lineHeight: '1.8', color: 'var(--text)', marginBottom: '8px' };

export default function ShippingPolicyPage() {
  const cod = SHIPPING.codCities.join(' and ');
  const [minDays, maxDays] = SHIPPING.otherCitiesDays;
  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      <JsonLd data={breadcrumbSchema([['Home', '/'], ['Shipping & Delivery', '/shipping-policy']])} />
      <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '24px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: '800' }}>Shipping & Delivery Policy</h1>
      </div>
      <div className="container" style={{ padding: '32px 20px', maxWidth: '820px' }}>
        <section style={box}>
          <h2 style={h2}>Delivery charge</h2>
          <p style={p}>Delivery costs a flat Rs. {SHIPPING.cost} for every order, anywhere in Pakistan.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Delivery time</h2>
          <p style={p}>{cod}: usually the same day.</p>
          <p style={p}>All other cities in Pakistan: usually {minDays} to {maxDays} working days.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Payment</h2>
          <p style={p}>Cash on Delivery is available in {cod}. For Cash on Delivery orders, the Rs. {SHIPPING.cost} delivery charge is paid in advance and the rest on delivery.</p>
          <p style={p}>For other cities, the full amount is paid in advance by Easypaisa, JazzCash or bank transfer. Upload the payment screenshot at checkout so we can confirm your order.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Tracking your order</h2>
          <p style={p}>Use the <Link href="/track-order" style={{ color: 'var(--primary)' }}>Track Order</Link> page with your Order ID and phone number, or with your phone number only to see all of your orders.</p>
        </section>
        <section style={box}>
          <h2 style={h2}>Questions</h2>
          <p style={p}>
            Call <a href={`tel:${BUSINESS.phone}`} style={{ color: 'var(--primary)' }}>{BUSINESS.phoneLocal}</a>, message us on{' '}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>WhatsApp</a>, or email{' '}
            <a href={`mailto:${BUSINESS.email}`} style={{ color: 'var(--primary)' }}>{BUSINESS.email}</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
