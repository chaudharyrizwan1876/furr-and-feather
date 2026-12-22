import Link from 'next/link';
import { rupees } from '@/lib/priceGuides';

const cell = { padding: '10px 12px', borderBottom: '1px solid var(--border)', textAlign: 'left' };
const head = { ...cell, backgroundColor: 'var(--bg)', fontWeight: '700', whiteSpace: 'nowrap' };
const note = { display: 'block', fontSize: '12px', fontWeight: '400', color: 'var(--text-muted)' };

// A plain HTML table: the format search engines and AI assistants read
// prices from most reliably. Three columns, so the price fits on a phone.
export default function PriceTable({ rows, caption }) {
  return (
    <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '10px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: 'var(--text)' }}>
        <caption style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" style={head}>Product</th>
            <th scope="col" style={head}>Pack</th>
            <th scope="col" style={head}>Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td style={cell}>
                <Link href={`/products/${row.slug}`} style={{ color: 'var(--primary)', fontWeight: '600' }}>{row.name}</Link>
                {row.suitableFor && <span style={note}>For {row.suitableFor.toLowerCase()}</span>}
              </td>
              <td style={{ ...cell, whiteSpace: 'nowrap' }}>{row.size}</td>
              <td style={{ ...cell, whiteSpace: 'nowrap', fontWeight: '700' }}>
                {rupees(row.price)}
                {!row.inStock && <span style={note}>Out of stock</span>}
                {row.perKg && <span style={note}>{rupees(row.perKg)} per kg</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
