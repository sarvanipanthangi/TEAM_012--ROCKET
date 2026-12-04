import { useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { SectionLabel, Reveal } from '../components/ui.jsx';
import { PRODUCTS, byId } from '../data/products.js';
import { Link } from '../lib/router.jsx';

// Hand-curated order for each tab: ids from the central catalogue.
const TABS = [
  { id: 'picks', name: 'Editor’s Picks', ids: ['wh-1000xm6', 'macbook-air-13', 'iphone-17', 'watch-series-11', 'mx-master-3s'] },
  { id: 'trending', name: 'Trending', ids: ['galaxy-s25-ultra', 'oneplus-13', 'galaxy-tab-s10-plus', 'wh-1000xm5', 'samsung-45w'] },
  { id: 'new', name: 'Just Landed', ids: ['iphone-17-pro', 'spectre-x360', 'oneplus-nord-5', 'galaxy-watch8', 'mx-keys-s'] },
];

export default function Edit() {
  const [tab, setTab] = useState('picks');
  const list = (TABS.find((t) => t.id === tab).ids.map((id) => byId[id]).filter(Boolean));
  return (
    <section className="edit" data-theme="light" aria-labelledby="edit-h">
      <div className="edit__head">
        <div>
          <SectionLabel>03 / THE EDIT</SectionLabel>
          <Reveal as="h2" id="edit-h" className="display">What people are <br /><em>actually</em> buying.</Reveal>
        </div>
        <div className="edit__tools">
          <div className="filters" role="group" aria-label="Filter the edit">
            {TABS.map((t) => (
              <button type="button" key={t.id} className={t.id === tab ? 'is-on' : ''} aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>
                {t.name}
              </button>
            ))}
          </div>
          <p>A short list from {PRODUCTS.length} sample products. <Link to="/shop" className="text-link">See everything</Link></p>
        </div>
      </div>
      <div className="edit__grid" key={tab} aria-live="polite">
        {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} feature={i === 0} />)}
      </div>
    </section>
  );
}
