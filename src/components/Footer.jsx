import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { Magnetic } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { STORE } from '../config.js';
import { useReducedMotion } from '../lib/hooks.js';

const COLS = [
  ['Explore', [['/shop', 'Shop'], ['/new', 'New In'], ['/pc-builder', 'PC Builder'], ['/offers', 'Offers'], ['/?to=departments', 'All Departments']]],
  ['Customer Support', [['/info/contact', 'Contact Us'], ['/info/track', 'Track Order'], ['/info/shipping', 'Shipping Information'], ['/info/returns', 'Returns and Replacements'], ['/info/faqs', 'FAQs'], ['/info/warranty', 'Warranty Information']]],
  ['Social (placeholders)', [['/info/social', 'Instagram'], ['/info/social', 'X'], ['/info/social', 'YouTube'], ['/info/social', 'LinkedIn']]],
  ['Legal', [['/info/privacy', 'Privacy Policy'], ['/info/terms', 'Terms and Conditions'], ['/info/credits', 'Photo Credits']]],
];

export default function Footer() {
  const still = useReducedMotion();
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div className="footer__brand">
          <p className="logo"><Logo /></p>
          <p>Considered technology, honestly presented. Six departments and nothing filler.</p>
          <address>{STORE.address}</address>
        </div>
        {COLS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>{links.map(([to, name]) => <li key={name}><Link to={to}>{name}</Link></li>)}</ul>
          </nav>
        ))}
        <div>
          <h2>Contact</h2>
          <ul>
            <li><a href={`mailto:${STORE.email}`}>{STORE.email.split('@')[0]}@<wbr />{STORE.email.split('@')[1]}</a></li>
            <li>{STORE.phone}</li>
            <li>{STORE.hours}</li>
          </ul>
        </div>
      </div>
      <div className="footer__bar">
        <p>© {new Date().getFullYear()} NEXORA. Demonstration website: no real orders or payments. Product names and brands belong to their owners; no affiliation is implied.</p>
        <Magnetic>
          <button type="button" className="to-top" onClick={() => { window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); document.getElementById('main')?.focus({ preventScroll: true }); }}>
            Back to top <span><Icon name="up" size={18} /></span>
          </button>
        </Magnetic>
      </div>
      <div className="footer__mark" aria-hidden="true">
        <svg viewBox="0 0 1000 232" preserveAspectRatio="xMidYMid meet">
          <text x="500" y="226" textAnchor="middle" textLength="940" lengthAdjust="spacingAndGlyphs">nexora</text>
        </svg>
      </div>
    </footer>
  );
}
