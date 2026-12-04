import ProductCard from '../components/ProductCard.jsx';
import { SectionLabel } from '../components/ui.jsx';
import { byId } from '../data/products.js';
import { Link } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';

export default function Favourites() {
  const { favs } = useStore();
  const list = favs.map((id) => byId[id]).filter(Boolean);
  return (
    <div className="page">
      <header className="page__hero"><div><SectionLabel>WISHLIST</SectionLabel><h1>Favourites</h1><p>Saved on this device.</p></div></header>
      {list.length ? (
        <div className="grid">{list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
      ) : (
        <div className="empty"><p>Nothing saved yet. Tap the heart on any product.</p><Link to="/shop" className="btn btn--solid">Browse the store</Link></div>
      )}
    </div>
  );
}
