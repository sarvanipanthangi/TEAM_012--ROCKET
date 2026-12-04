import ProductCard, { FavButton, Price } from '../components/ProductCard.jsx';
import Icon from '../components/Icon.jsx';
import { PRODUCTS, byId, categoryById } from '../data/products.js';
import { Link, navigate, useRoute } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';
import { parallax } from '../lib/hooks.js';
import NotFound from './NotFound.jsx';

export default function Product() {
  const { parts } = useRoute();
  const { add, setDrawer } = useStore();
  const p = byId[parts[1]];
  if (!p) return <NotFound />;
  const cat = categoryById[p.category];
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/shop">Store</Link> / <Link to={`/shop/${cat.id}`}>{cat.name}</Link> / <span aria-current="page">{p.name}</span>
      </nav>
      <div className="pdp">
        <div className="pdp__img" style={{ '--tint': cat.tint }} {...parallax}>
          <img src={p.image} alt={`${p.brand} ${p.name}, illustrative render`} width="900" height="900" />
          <small>Illustrative render, not the actual product.</small>
        </div>
        <div className="pdp__body">
          <p className="card__brand">{p.brand}</p>
          <h1>{p.name}</h1>
          <p className="pdp__spec">{p.spec}</p>
          <p>{p.about}</p>
          <Price product={p} />
          <p className={p.inStock ? 'stock' : 'stock stock--out'}>{p.inStock ? 'In stock (sample availability)' : 'Sold out'}</p>
          <div className="row">
            <button type="button" className="btn btn--solid" onClick={() => add(p.id)} disabled={!p.inStock}>{p.inStock ? 'Add to cart' : 'Sold out'}</button>
            <button type="button" className="btn btn--line" disabled={!p.inStock} onClick={() => { add(p.id); setDrawer(false); navigate('/checkout'); }}>Buy now (demo)</button>
            <FavButton product={p} className="fav--inline" />
          </div>
          <dl className="specs">
            <div><dt>Department</dt><dd>{cat.name}</dd></div>
            <div><dt>Key specification</dt><dd>{p.spec}</dd></div>
            <div><dt>Replacement</dt><dd>7 days (sample policy)</dd></div>
            <div><dt>Dispatch</dt><dd>Within 24 hours (sample policy)</dd></div>
          </dl>
          <p className="muted"><Icon name="seal" size={16} /> Specifications and prices are sample data. Confirm with the manufacturer.</p>
        </div>
      </div>
      <section className="related" aria-labelledby="rel-h">
        <h2 id="rel-h">More in {cat.name}</h2>
        <div className="grid">{related.map((x, i) => <ProductCard key={x.id} product={x} index={i} />)}</div>
      </section>
    </div>
  );
}
