import { useState } from 'react';
import { CREDITS } from '../data/photos.js';
import { SectionLabel } from '../components/ui.jsx';
import { Link, useRoute } from '../lib/router.jsx';
import { STORE, SHIPPING } from '../config.js';
import { useStore } from '../store/store.jsx';
import NotFound from './NotFound.jsx';

function Track() {
  const { orders, money } = useStore();
  const [id, setId] = useState('');
  const [result, setResult] = useState(null);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); setResult(orders.find((o) => o.id === id.trim().toUpperCase()) || false); }}>
      <label>Demo order number<input value={id} onChange={(e) => setId(e.target.value)} placeholder="NX-DEMO-…" required /></label>
      <button type="submit" className="btn btn--solid">Track order</button>
      <p role="status">{result ? `${result.id}: received (simulated status). Total ${money(result.total)}.` : result === false ? 'No demo order with that number on this device.' : ''}</p>
      <p className="muted">Only orders placed in this browser can be found. Live tracking needs a carrier integration.</p>
    </form>
  );
}

const FAQ = [
  ['Is this a real store?', 'No. It is a front-end demonstration. Nothing is charged or shipped.'],
  ['Does the code NEXORA10 work?', 'Yes, in the demo cart and checkout, until the offer date. It applies to one device on your first demo order.'],
  ['Where are my cart and favourites kept?', 'In this browser’s local storage. Clearing site data removes them.'],
  ['Are the product images real?', 'The six department images are real photographs, some of older models than those listed. Individual product images are unbranded renders.'],
];

const PAGES = {
  credits: ['Photo Credits', () => <><p>Photographs from Wikimedia Commons, resized and cropped for this site. The cropped or resized versions of CC BY-SA images are shared under the same licence.</p><ul>{CREDITS.map(([what, who, name, licence, source]) => <li key={what}><a href={source} target="_blank" rel="noreferrer">{what}</a>, by {who}. <a href={licence} target="_blank" rel="noreferrer">{name}</a></li>)}</ul></>],
  contact: ['Contact Us', () => <><p>Placeholder details. Replace them in <code>src/config.js</code>.</p><p>Email: <a href={`mailto:${STORE.email}`}>{STORE.email}</a><br />Phone: {STORE.phone}<br />Hours: {STORE.hours}<br />Address: {STORE.address}</p></>],
  track: ['Track Order', Track],
  shipping: ['Shipping Information', () => <><p>Sample policy for this demonstration.</p><ul><li>Dispatch within 24 hours on working days.</li><li>Free delivery on orders of ₹{SHIPPING.freeAbove.toLocaleString('en-IN')} or more, otherwise ₹{SHIPPING.fee}.</li><li>Delivery times depend on your PIN code.</li></ul></>],
  returns: ['Returns and Replacements', () => <><p>Sample policy: replacement within 7 days of delivery for defective or wrongly shipped items, with box, accessories and invoice.</p><p>To start a request, email <a href={`mailto:${STORE.email}`}>{STORE.email}</a> (placeholder).</p></>],
  faqs: ['FAQs', () => FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)],
  warranty: ['Warranty Information', () => <p>Products carry the manufacturer’s warranty. Duration and coverage vary by brand and model; check the card in the box. This is placeholder text, not a warranty commitment.</p>],
  privacy: ['Privacy Policy', () => <><p>Placeholder policy. Have a qualified adviser write the real one.</p><p>This demonstration has no server. Cart, favourites, demo profile and demo orders stay in your browser’s local storage. Newsletter and checkout entries are not transmitted. Remove everything from the <Link to="/account">account page</Link>.</p></>],
  terms: ['Terms and Conditions', () => <p>Placeholder terms. This website is a demonstration: it makes no offer to sell, and prices, specifications, availability and policies are examples only.</p>],
  social: ['Social channels', () => <p>NEXORA has no live social accounts yet. Instagram, X, YouTube and LinkedIn links are placeholders; add the real profile addresses in <code>src/components/Footer.jsx</code>.</p>],
};

export default function Info() {
  const { parts } = useRoute();
  const page = PAGES[parts[1]];
  if (!page) return <NotFound />;
  const [title, Body] = page;
  return (
    <div className="page page--narrow">
      <header className="page__hero"><div><SectionLabel>HELP & LEGAL</SectionLabel><h1>{title}</h1></div></header>
      <div className="prose"><Body key={parts[1]} /></div>
    </div>
  );
}
