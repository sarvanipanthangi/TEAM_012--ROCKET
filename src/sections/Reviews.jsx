import { useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { SectionLabel, Reveal } from '../components/ui.jsx';
import { Link } from '../lib/router.jsx';

const REVIEWS = [
  { name: 'Sample Customer A', initials: 'A', stars: 5, product: 'wh-1000xm6', label: 'Sony WH-1000XM6', text: 'The noise cancelling handles my metro commute well. Took two days to get used to the touch controls, now I don’t think about them.' },
  { name: 'Sample Customer B', initials: 'B', stars: 4, product: 'macbook-air-13', label: 'MacBook Air 13″', text: 'Light enough that I stopped carrying the charger to college. I wish it had one more port, but nothing else has bothered me.' },
  { name: 'Sample Customer C', initials: 'C', stars: 5, product: 'oneplus-13', label: 'OnePlus 13', text: 'Box arrived sealed and the invoice matched. Battery gets me through a long shift with some to spare.' },
];

export default function Reviews() {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const r = REVIEWS[active];
  const onKey = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + REVIEWS.length) % REVIEWS.length;
    setActive(next);
    tabs.current[next].focus();
  };
  return (
    <section className="reviews sheet" aria-labelledby="rev-h">
      <SectionLabel>07 / THE CUSTOMERS</SectionLabel>
      <Reveal as="h2" id="rev-h" className="display">Real people. <br /><em>Real opinions.</em></Reveal>
      <p className="reviews__flag">The three reviews below are <strong>sample testimonials</strong> written for this demonstration. Replace them with real, consented reviews before launch.</p>
      <div className="reviews__split">
        <div className="reviews__people" role="tablist" aria-label="Customers" aria-orientation="vertical" onKeyDown={onKey}>
          {REVIEWS.map((x, i) => (
            <button type="button" role="tab" key={x.name} id={`rev-tab-${i}`} ref={(el) => { tabs.current[i] = el; }} aria-selected={i === active} aria-controls="rev-panel" tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}>
              <span className="avatar" aria-hidden="true">{x.initials}</span>
              <span><b>{x.name}</b><small>{x.label}</small></span>
            </button>
          ))}
        </div>
        <div className="reviews__panel" role="tabpanel" id="rev-panel" aria-labelledby={`rev-tab-${active}`}>
          <figure className="review" key={r.name}>
            <div className="stars" role="img" aria-label={`${r.stars} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={20} fill={n <= r.stars} />)}
            </div>
            <blockquote>“{r.text}”</blockquote>
            <figcaption>
              <b>{r.name}</b>
              <small>Bought: <Link to={`/product/${r.product}`}>{r.label}</Link></small>
              <small className="verified"><Icon name="check" size={13} /> Verified purchase (demo badge)</small>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
