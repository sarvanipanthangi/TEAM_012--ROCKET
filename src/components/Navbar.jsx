import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { Overlay } from './ui.jsx';
import { Link, navigate, useRoute } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';
import { useScroll } from '../lib/hooks.js';
import { searchProducts } from '../lib/search.js';
import { CATEGORIES } from '../data/products.js';

export const NAV = [['/new', 'New In'], ['/pc-builder', 'PC Builder'], ['/offers', 'Offers']];
const PLACEHOLDER = 'Search devices, brands...';

/** Search field with live results; used inline in the bar and in the mobile overlay. */
function SearchBox({ onDone, autoFocus = false }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const { money } = useStore();
  const { raw } = useRoute();
  const results = useMemo(() => searchProducts(q).slice(0, 5), [q]);
  const show = open && q.trim().length > 0;
  useEffect(() => { setQ(''); setOpen(false); }, [raw]);
  const go = (to) => { setOpen(false); setQ(''); document.activeElement?.blur(); onDone?.(); navigate(to); };
  return (
    <div
      className="searchbox"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape' && show) { e.stopPropagation(); setOpen(false); } }}
    >
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop'); }}>
        <Icon name="search" size={16} />
        <input type="search" value={q} placeholder={PLACEHOLDER} aria-label="Search products" autoComplete="off" data-autofocus={autoFocus || undefined}
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }} />
      </form>
      {show && (
        <div className="searchbox__results" aria-live="polite">
          {results.length === 0 && <p className="muted">No matches for “{q}”.</p>}
          {results.map((p) => (
            // preventDefault keeps focus in the field so the list does not close before the click lands (Safari)
            <button type="button" key={p.id} onMouseDown={(e) => e.preventDefault()} onClick={() => go(`/product/${p.id}`)}>
              <img src={p.image} alt="" /><span><b>{p.name}</b><small>{p.brand} · {money(p.price)}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ShopMenu({ active }) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const timer = useRef(0);
  const root = useRef(null);
  const { raw } = useRoute();
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { clearTimeout(timer.current); pinned.current = false; setOpen(false); };
  useEffect(() => { hide(); }, [raw]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!root.current.contains(e.target)) hide(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const items = () => [...root.current.querySelectorAll('.shopmenu__panel a')];
  const onKey = (e) => {
    if (e.key === 'Escape') { hide(); root.current.querySelector('button').focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    show();
    requestAnimationFrame(() => {
      const list = items();
      const at = list.indexOf(document.activeElement);
      const next = at < 0 ? (e.key === 'ArrowDown' ? 0 : list.length - 1) : (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    });
  };

  return (
    <div
      ref={root}
      className={`shopmenu ${open ? 'is-open' : ''}`}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(); }}
      // A short grace period stops flicker while the pointer crosses to the panel.
      onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !pinned.current) timer.current = setTimeout(() => setOpen(false), 180); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hide(); }}
      onKeyDown={onKey}
    >
      <button type="button" aria-expanded={open} aria-controls="shop-menu" aria-current={active ? 'page' : undefined}
        onClick={() => { if (open && pinned.current) hide(); else { pinned.current = true; show(); } }}>
        Shop <Icon name="chevron" size={14} />
      </button>
      <div className="shopmenu__panel" id="shop-menu">
        <ul>
          {CATEGORIES.map((c) => <li key={c.id}><Link to={`/shop/${c.id}`} onClick={hide}>{c.name}<Icon name="right" size={14} /></Link></li>)}
        </ul>
        <Link to="/shop" className="shopmenu__all" onClick={hide}>View all products</Link>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { count, favs, setDrawer } = useStore();
  const { path } = useRoute();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const badge = useRef(null);
  useScroll(() => setScrolled(window.scrollY > 12));
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    if (count) badge.current?.animate?.([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 350, easing: 'ease-out' });
  }, [count]);

  const current = (to) => (path === to || path.startsWith(to + '/') ? 'page' : undefined);
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <button type="button" className="icon-btn nav__burger" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}><Icon name="menu" /></button>
      <Link to="/" className="logo" aria-label="nexora home"><Logo /></Link>
      <nav className="nav__links" aria-label="Main">
        <ShopMenu active={!!current('/shop')} />
        {NAV.map(([to, name]) => <Link key={to} to={to} aria-current={current(to)}>{name}</Link>)}
      </nav>
      <div className="nav__actions">
        <div className="nav__searchfield"><SearchBox /></div>
        <button type="button" className="icon-btn nav__searchbtn" onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
        <Link to="/favourites" className="icon-btn nav__fav" aria-label={`Favourites, ${favs.length} saved`}><Icon name="heart" />{favs.length > 0 && <b>{favs.length}</b>}</Link>
        <button type="button" className="icon-btn" onClick={() => setDrawer(true)} aria-label={`Cart, ${count} items`}>
          <Icon name="bag" />{count > 0 && <b ref={badge} data-testid="cart-count">{count}</b>}
        </button>
        <Link to="/account" className="icon-btn nav__account" aria-label="Account"><Icon name="user" /></Link>
      </div>
      {search && (
        <Overlay onClose={() => setSearch(false)} label="Search products" className="overlay--search">
          <div className="searchsheet">
            <SearchBox autoFocus onDone={() => setSearch(false)} />
            <button type="button" className="icon-btn" onClick={() => setSearch(false)} aria-label="Close search"><Icon name="close" /></button>
          </div>
        </Overlay>
      )}
      {menu && (
        <Overlay onClose={() => setMenu(false)} label="Menu" className="overlay--menu">
          <button type="button" className="icon-btn overlay__close" onClick={() => setMenu(false)} aria-label="Close menu" data-autofocus><Icon name="close" /></button>
          <nav aria-label="Mobile">
            <button type="button" className="menu__shop" aria-expanded={shopOpen} onClick={() => setShopOpen((v) => !v)}>Shop <Icon name="chevron" size={24} /></button>
            {shopOpen && (
              <div className="menu__cats">
                {CATEGORIES.map((c) => <Link key={c.id} to={`/shop/${c.id}`} onClick={() => setMenu(false)}>{c.name}</Link>)}
                <Link to="/shop" onClick={() => setMenu(false)}>View all products</Link>
              </div>
            )}
            {[...NAV, ['/favourites', 'Favourites'], ['/account', 'Account']].map(([to, name], i) => (
              <Link key={to} to={to} style={{ '--i': i }} aria-current={current(to)} onClick={() => setMenu(false)}>{name}</Link>
            ))}
          </nav>
        </Overlay>
      )}
    </header>
  );
}
