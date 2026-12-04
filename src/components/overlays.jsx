import { useState } from 'react';
import Icon from './Icon.jsx';
import { Overlay } from './ui.jsx';
import { FavButton, Price } from './ProductCard.jsx';
import { useStore } from '../store/store.jsx';
import { byId } from '../data/products.js';
import { Link, navigate } from '../lib/router.jsx';
import { OFFER } from '../config.js';

export function QuickView() {
  const { quick, setQuick, add } = useStore();
  const p = byId[quick];
  if (!p) return null;
  const close = () => setQuick(null);
  return (
    <Overlay onClose={close} label={`Quick view: ${p.name}`} className="overlay--modal">
      <button type="button" className="icon-btn overlay__close" onClick={close} aria-label="Close quick view" data-autofocus><Icon name="close" /></button>
      <div className="quick">
        <div className="quick__img"><img src={p.image} alt={`${p.brand} ${p.name}, illustrative render`} /></div>
        <div className="quick__body">
          <p className="card__brand">{p.brand}</p>
          <h2>{p.name}</h2>
          <p className="muted">{p.spec}</p>
          <p>{p.about}</p>
          <Price product={p} />
          <p className={p.inStock ? 'stock' : 'stock stock--out'}>{p.inStock ? 'In stock (sample)' : 'Sold out'}</p>
          <div className="row">
            <button type="button" className="btn btn--solid" onClick={() => add(p.id)} disabled={!p.inStock}>Add to cart</button>
            <FavButton product={p} className="fav--inline" />
          </div>
          <Link to={`/product/${p.id}`} className="text-link" onClick={close}>Full details <Icon name="right" size={16} /></Link>
        </div>
      </div>
    </Overlay>
  );
}

export function Qty({ line }) {
  const { setQty } = useStore();
  return (
    <div className="qty" role="group" aria-label={`Quantity for ${line.name}`}>
      <button type="button" onClick={() => setQty(line.id, line.qty - 1)} aria-label="Decrease quantity"><Icon name="minus" size={14} /></button>
      <span aria-live="polite">{line.qty}</span>
      <button type="button" onClick={() => setQty(line.id, line.qty + 1)} aria-label="Increase quantity" disabled={line.qty >= 5}><Icon name="plus" size={14} /></button>
    </div>
  );
}

export function CartLines({ onNavigate }) {
  const { lines, setQty, money } = useStore();
  return (
    <ul className="lines">
      {lines.map((l) => (
        <li key={l.id}>
          <div className="lines__img">{l.image ? <img src={l.image} alt="" /> : <span aria-hidden="true">PC</span>}</div>
          <div className="lines__info">
            <Link to={l.category === 'pc' ? '/pc-builder' : `/product/${l.id}`} onClick={onNavigate}>{l.name}</Link>
            <small>{l.spec}</small>
            <div className="row">
              <Qty line={l} />
              <button type="button" className="text-link" onClick={() => setQty(l.id, 0)} aria-label={`Remove ${l.name}`}>Remove</button>
            </div>
          </div>
          <strong>{money(l.price * l.qty)}</strong>
        </li>
      ))}
    </ul>
  );
}

export function PromoForm() {
  const { code, setCode, totals } = useStore();
  const [value, setValue] = useState(code);
  const apply = (e) => { e.preventDefault(); setCode(value.trim().toUpperCase()); };
  return (
    <form className="promo-form" onSubmit={apply}>
      <label htmlFor="promo">Promo code</label>
      <div className="row">
        <input id="promo" value={value} onChange={(e) => setValue(e.target.value)} placeholder={OFFER.code} autoComplete="off" />
        <button type="submit" className="btn btn--line">Apply</button>
        {code && <button type="button" className="text-link" onClick={() => { setCode(''); setValue(''); }}>Clear</button>}
      </div>
      <p role="status" className={totals.error ? 'form-error' : 'form-ok'}>
        {totals.error || (totals.discount ? `${code} applied: 10% off your priciest device.` : '')}
      </p>
    </form>
  );
}

export function Totals() {
  const { totals, money } = useStore();
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd data-testid="subtotal">{money(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="totals__off"><dt>Launch discount</dt><dd>−{money(totals.discount)}</dd></div>}
      <div><dt>Delivery</dt><dd>{totals.delivery ? money(totals.delivery) : 'Free'}</dd></div>
      <div className="totals__sum"><dt>Total</dt><dd data-testid="total">{money(totals.total)}</dd></div>
    </dl>
  );
}

export function CartDrawer() {
  const { drawer, setDrawer, lines, count } = useStore();
  if (!drawer) return null;
  const close = () => setDrawer(false);
  return (
    <Overlay onClose={close} label="Shopping cart" className="overlay--drawer">
      <header className="drawer__head">
        <h2>Your cart <span>{count}</span></h2>
        <button type="button" className="icon-btn" onClick={close} aria-label="Close cart" data-autofocus><Icon name="close" /></button>
      </header>
      {lines.length === 0 ? (
        <div className="empty">
          <p>Your cart is empty.</p>
          <button type="button" className="btn btn--solid" onClick={() => { close(); navigate('/shop'); }}>Browse the store</button>
        </div>
      ) : (
        <>
          <div className="drawer__scroll"><CartLines onNavigate={close} /></div>
          <footer className="drawer__foot">
            <PromoForm />
            <Totals />
            <button type="button" className="btn btn--solid btn--block" onClick={() => { close(); navigate('/checkout'); }}>Demo checkout</button>
          </footer>
        </>
      )}
    </Overlay>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast"><Icon name="check" size={16} /> {t.message}</div>)}
    </div>
  );
}
