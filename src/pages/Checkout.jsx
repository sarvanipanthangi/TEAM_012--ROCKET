import { useEffect, useState } from 'react';
import { SectionLabel } from '../components/ui.jsx';
import { CartLines, PromoForm, Totals } from '../components/overlays.jsx';
import { Link } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';
import { isEmail } from '../lib/newsletter.js';

const FIELDS = [
  ['name', 'Full name', 'name', (v) => v.trim().length > 1],
  ['email', 'Email', 'email', isEmail],
  ['phone', 'Mobile number (10 digits)', 'tel', (v) => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''))],
  ['address', 'Address', 'street-address', (v) => v.trim().length > 7],
  ['city', 'City', 'address-level2', (v) => v.trim().length > 1],
  ['pin', 'PIN code', 'postal-code', (v) => /^[1-9]\d{5}$/.test(v.trim())],
];

export default function Checkout() {
  const { lines, totals, placeOrder, profile, money } = useStore();
  const [form, setForm] = useState({ name: profile.name || '', email: profile.email || '', phone: '', address: '', city: '', pin: '' });
  const [pay, setPay] = useState('Cash on delivery');
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  useEffect(() => { if (order) { window.scrollTo(0, 0); document.getElementById('done-h')?.focus(); } }, [order]);

  const submit = (e) => {
    e.preventDefault();
    const bad = Object.fromEntries(FIELDS.filter(([k, , , ok]) => !ok(form[k])).map(([k, label]) => [k, `Check: ${label.toLowerCase()}`]));
    setErrors(bad);
    const first = Object.keys(bad)[0];
    if (first) { document.getElementById('co-' + first).focus(); return; }
    setOrder(placeOrder({ payment: pay }));
  };

  if (order) {
    return (
      <div className="page"><div className="empty">
        <SectionLabel>DEMO ORDER CONFIRMED</SectionLabel>
        <h1 id="done-h" tabIndex={-1}>Thank you.</h1>
        <p>Order <b>{order.id}</b> for {money(order.total)}{order.discount ? ` (saved ${money(order.discount)})` : ''}. No payment was taken and nothing will be shipped.</p>
        <div className="row"><Link to="/account" className="btn btn--solid">View demo orders</Link><Link to="/shop" className="btn btn--line">Keep browsing</Link></div>
      </div></div>
    );
  }
  if (!lines.length) {
    return <div className="page"><div className="empty"><h1>Checkout</h1><p>Your cart is empty.</p><Link to="/shop" className="btn btn--solid">Browse the store</Link></div></div>;
  }
  return (
    <div className="page">
      <header className="page__hero"><div><SectionLabel>CHECKOUT</SectionLabel><h1>Demo checkout</h1></div></header>
      <p className="banner"><strong>Demonstration only.</strong> No payment is collected and details are not sent or saved. Please use made-up details.</p>
      <div className="two">
        <form className="form" onSubmit={submit} noValidate>
          <h2>Delivery details</h2>
          {FIELDS.map(([k, label, auto]) => (
            <label key={k}>{label}
              <input id={'co-' + k} autoComplete={auto} value={form[k]} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `err-${k}` : undefined} onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setErrors(({ [k]: _fixed, ...rest }) => rest); }} />
              {errors[k] && <span id={`err-${k}`} className="form-error">{errors[k]}</span>}
            </label>
          ))}
          <fieldset>
            <legend>Payment method (simulated)</legend>
            {['Cash on delivery', 'UPI (simulated)', 'Card (simulated)'].map((m) => (
              <label key={m} className="check"><input type="radio" name="pay" checked={pay === m} onChange={() => setPay(m)} /> {m}</label>
            ))}
            <p className="muted">A live store would hand off to a payment gateway here. No card or UPI details are requested.</p>
          </fieldset>
          <button type="submit" className="btn btn--solid btn--block">Place demo order · {money(totals.total)}</button>
        </form>
        <aside className="summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <CartLines />
          <PromoForm />
          <Totals />
        </aside>
      </div>
    </div>
  );
}
