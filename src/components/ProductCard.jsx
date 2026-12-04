import Icon from './Icon.jsx';
import { useStore } from '../store/store.jsx';
import { Link } from '../lib/router.jsx';

export function FavButton({ product, className = '' }) {
  const { favs, toggleFav } = useStore();
  const on = favs.includes(product.id);
  return (
    <button type="button" className={`fav ${on ? 'is-on' : ''} ${className}`} aria-pressed={on} aria-label={`${on ? 'Remove' : 'Save'} ${product.name} ${on ? 'from' : 'to'} favourites`} onClick={() => toggleFav(product.id)}>
      <Icon name="heart" size={18} fill={on} />
    </button>
  );
}

export function Price({ product }) {
  const { money } = useStore();
  return (
    <p className="price">
      <strong>{money(product.price)}</strong>
      {product.mrp && (<><s><span className="sr-only">Original price </span>{money(product.mrp)}</s><em>{product.discount}% off</em></>)}
    </p>
  );
}

export default function ProductCard({ product, index = 0, feature = false }) {
  const { add, setQuick } = useStore();
  return (
    <article className={`card ${feature ? 'card--feature' : ''}`} style={{ '--i': index }}>
      <div className="card__stage">
        <Link to={`/product/${product.id}`} className="card__img" aria-label={`View ${product.name}`} tabIndex={-1}>
          <img src={product.image} alt={`${product.brand} ${product.name}, illustrative render`} loading="lazy" decoding="async" width="900" height="900" />
        </Link>
        {product.badge && <span className="badge">{product.badge}</span>}
        <FavButton product={product} />
        <button type="button" className="card__quick" onClick={() => setQuick(product.id)} aria-label={`Quick view ${product.name}`}>
          <Icon name="eye" size={16} /> Quick view
        </button>
      </div>
      <div className="card__body">
        <p className="card__brand">{product.brand}</p>
        <h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3>
        <p className="card__spec">{product.spec}</p>
        <Price product={product} />
        <button type="button" className="btn btn--line card__add" onClick={() => add(product.id)} disabled={!product.inStock} aria-label={product.inStock ? `Add ${product.name} to cart` : `${product.name} is sold out`}>
          {product.inStock ? <><Icon name="plus" size={16} /> Add to cart</> : 'Sold out'}
        </button>
      </div>
    </article>
  );
}
