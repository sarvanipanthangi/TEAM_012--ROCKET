import { PHOTOS } from '../data/photos.js';
import Icon from '../components/Icon.jsx';
import { SectionLabel, Reveal } from '../components/ui.jsx';
import { CATEGORIES, PRODUCTS, categoryById } from '../data/products.js';
import { Link } from '../lib/router.jsx';
import { parallax } from '../lib/hooks.js';

function Tile({ id, grow }) {
  const c = categoryById[id];
  const count = PRODUCTS.filter((p) => p.category === id).length;
  return (
    <Link to={`/shop/${id}`} className={`tile tile--${id}`} style={{ '--grow': grow }} data-cursor="explore" {...parallax}>
      <span className="tile__no">0{CATEGORIES.indexOf(c) + 1}</span>
      <span className="tile__img"><img src={PHOTOS[c.id]} alt={`${c.name}: photograph`} loading="lazy" width="900" height="900" /></span>
      <span className="tile__text">
        <b>{c.name}</b>
        <small>{c.short} · {count} products</small>
      </span>
      <span className="tile__go"><Icon name="upRight" /></span>
    </Link>
  );
}

export default function Departments() {
  return (
    <section className="depts" data-theme="light" id="departments" aria-labelledby="dept-h" tabIndex={-1}>
      <SectionLabel>02 / THE DEPARTMENTS</SectionLabel>
      <Reveal as="h2" id="dept-h" className="display">Six aisles. <br /><em>Nothing filler.</em></Reveal>
      <Reveal className="collage">
        <div className="collage__top">
          <Tile id="smartphones" grow={7} />
          <div className="collage__stack">
            <Tile id="laptops" grow={1} />
            <Tile id="headphones" grow={1} />
          </div>
        </div>
        <div className="collage__bottom">
          <Tile id="smartwatches" grow={1} />
          <Tile id="tablets" grow={1} />
          <Tile id="accessories" grow={1} />
        </div>
      </Reveal>
    </section>
  );
}
