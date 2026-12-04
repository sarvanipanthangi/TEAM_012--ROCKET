import { PHOTOS } from '../data/photos.js';
import ProductCard from '../components/ProductCard.jsx';
import { SectionLabel } from '../components/ui.jsx';
import { CATEGORIES, PRODUCTS, categoryById } from '../data/products.js';
import { Link, navigate, useRoute } from '../lib/router.jsx';
import { searchProducts } from '../lib/search.js';
import { inr } from '../lib/pricing.js';
import NotFound from './NotFound.jsx';

const SORTS = {
  featured: ['Featured', (a, b) => b.popularity - a.popularity],
  'price-asc': ['Price: low to high', (a, b) => a.price - b.price],
  'price-desc': ['Price: high to low', (a, b) => b.price - a.price],
  newest: ['Newest', (a, b) => b.added - a.added],
  discount: ['Biggest discount', (a, b) => b.discount - a.discount],
};
const PRICES = {
  all: ['Any price', 0, Infinity],
  u10: ['Under ₹10,000', 0, 9999],
  a: ['₹10,000 – ₹30,000', 10000, 29999],
  b: ['₹30,000 – ₹75,000', 30000, 74999],
  c: ['₹75,000 and above', 75000, Infinity],
};

export default function Shop({ mode }) {
  const { parts, query, path } = useRoute();
  const category = mode ? query.get('cat') : parts[1];
  const brand = query.get('brand') || '';
  const q = query.get('q') || '';
  const price = PRICES[query.get('price')] ? query.get('price') : 'all';
  const sort = SORTS[query.get('sort')] ? query.get('sort') : mode === 'new' ? 'newest' : mode === 'offers' ? 'discount' : 'featured';
  const stockOnly = query.get('stock') === '1';
  if (category && !categoryById[category]) return <NotFound />;

  // Filters live in the URL, so they survive refresh and the back button.
  const set = (key, value) => {
    const next = new URLSearchParams(query);
    value ? next.set(key, value) : next.delete(key);
    const s = next.toString();
    navigate(path + (s ? '?' + s : ''), { replace: true });
  };
  const catTo = (id) => (mode ? `${path}${id ? `?cat=${id}` : ''}` : id ? `/shop/${id}` : '/shop');

  const base = PRODUCTS.filter((p) => (mode === 'new' ? p.collections.includes('new') : mode === 'offers' ? p.discount > 0 : true));
  const [, lo, hi] = PRICES[price];
  const list = searchProducts(q, base)
    .filter((p) => (!category || p.category === category) && (!brand || p.brand === brand) && p.price >= lo && p.price <= hi && (!stockOnly || p.inStock))
    .sort(SORTS[sort][1]);
  const brands = [...new Set(base.filter((p) => !category || p.category === category).map((p) => p.brand))].sort();
  if (brand && !brands.includes(brand)) brands.push(brand);

  const meta = categoryById[category];
  const title = mode === 'new' ? 'New In' : mode === 'offers' ? 'Offers' : meta ? meta.name : q ? `“${q}”` : brand || 'The Store';
  const intro = mode === 'new' ? 'The latest arrivals in the sample catalogue.' : mode === 'offers' ? `Current sample markdowns, up to ${Math.max(...base.map((p) => p.discount))}% off.` : meta ? meta.line : 'Every product in one place.';

  return (
    <div className="page">
      <header className="page__hero">
        <div>
          <SectionLabel>{mode ? 'NEXORA' : meta ? 'DEPARTMENT' : 'ALL DEPARTMENTS'}</SectionLabel>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        {meta && <img className="page__photo" src={PHOTOS[meta.id]} alt="" />}
      </header>
      {mode === 'offers' && (
        <p className="banner">First order? Code <strong>NEXORA10</strong> takes 10% off your priciest device. <Link to="/?to=launch">See the launch special</Link></p>
      )}
      <nav className="chips" aria-label="Categories">
        <Link to={catTo('')} aria-current={!category ? 'page' : undefined}>All</Link>
        {CATEGORIES.map((c) => <Link key={c.id} to={catTo(c.id)} aria-current={category === c.id ? 'page' : undefined}>{c.name}</Link>)}
      </nav>
      <div className="toolbar">
        <label>Search<input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Filter by name or spec" /></label>
        <label>Brand
          <select value={brand} onChange={(e) => set('brand', e.target.value)}>
            <option value="">All brands</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label>Price
          <select value={price} onChange={(e) => set('price', e.target.value === 'all' ? '' : e.target.value)}>
            {Object.entries(PRICES).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
          </select>
        </label>
        <label>Sort
          <select value={sort} onChange={(e) => set('sort', e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={stockOnly} onChange={(e) => set('stock', e.target.checked ? '1' : '')} /> In stock only</label>
      </div>
      <p className="count" role="status">{list.length} {list.length === 1 ? 'product' : 'products'} · sample prices{list.length ? ` from ${inr(Math.min(...list.map((p) => p.price)))}` : ''}</p>
      {list.length ? (
        <div className="grid" key={category + sort + price + brand}>{list.map((p, i) => <ProductCard key={p.id} product={p} index={i % 8} />)}</div>
      ) : (
        <div className="empty">
          <p>Nothing matches those filters.</p>
          <button type="button" className="btn btn--solid" onClick={() => navigate(mode ? path : '/shop', { replace: true })}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
