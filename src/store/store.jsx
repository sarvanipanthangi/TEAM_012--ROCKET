// Cart, wishlist, orders and UI state. Persisted to localStorage in the browser.
// In production, replace these with calls to your commerce back end.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { byId } from '../data/products.js';
import { PC_PARTS, PC_SLOTS } from '../data/pcParts.js';
import { OFFER, SHIPPING } from '../config.js';
import { cartTotals, inr } from '../lib/pricing.js';

const memory = {};
export function load(key, fallback) {
  try {
    const v = JSON.parse(window.localStorage.getItem('nexora:' + key));
    if (v === null || Array.isArray(v) !== Array.isArray(fallback)) return memory[key] ?? fallback;
    return v;
  } catch { return memory[key] ?? fallback; }
}
function save(key, value) {
  memory[key] = value;
  try { window.localStorage.setItem('nexora:' + key, JSON.stringify(value)); } catch { /* storage blocked: keep in memory */ }
}

function usePersisted(key, fallback) {
  const [value, set] = useState(() => load(key, fallback));
  useEffect(() => save(key, value), [key, value]);
  useEffect(() => {
    const sync = (e) => { if (e.key === 'nexora:' + key) set(load(key, fallback)); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, set];
}

// A custom PC is stored in the cart as "pc:cpuId,gpuId,..." in slot order.
export function resolveItem(id) {
  if (!id.startsWith('pc:')) {
    const p = byId[id];
    return p ? { ...p } : null;
  }
  const ids = id.slice(3).split(',');
  const parts = PC_SLOTS.map((s, i) => PC_PARTS[s.id].find((p) => p.id === ids[i])).filter(Boolean);
  if (!parts.length) return null;
  return { id, brand: 'NEXORA', name: 'Custom PC build', spec: parts.map((p) => p.name).join(' · '), price: parts.reduce((s, p) => s + p.price, 0), image: null, category: 'pc', inStock: true };
}

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const MAX_QTY = 5;

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersisted('cart', []);
  const [favs, setFavs] = usePersisted('favs', []);
  const [code, setCode] = usePersisted('code', '');
  const [orders, setOrders] = usePersisted('orders', []);
  const [profile, setProfile] = usePersisted('profile', {});
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState(null);
  const [toasts, setToasts] = useState([]);
  const seq = useRef(0);

  const toast = useCallback((message) => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-2), { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const lines = useMemo(() => cart.map((l) => { const item = resolveItem(l.id); return item && { ...item, qty: l.qty }; }).filter(Boolean), [cart]);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const usedCodes = orders.map((o) => o.code).filter(Boolean);
  const totals = cartTotals(lines, { code, offer: OFFER, shipping: SHIPPING, usedCodes });

  const add = useCallback((id) => {
    const item = resolveItem(id);
    if (!item?.inStock) { toast('That item is sold out.'); return; }
    const found = load('cart', []).find((l) => l.id === id);
    if (found?.qty >= MAX_QTY) { toast(`Limit of ${MAX_QTY} per item.`); return; }
    setCart((c) => (c.some((l) => l.id === id) ? c.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l)) : [...c, { id, qty: 1 }]));
    toast(`${item.name} added to cart`);
  }, [setCart, toast]);

  const setQty = (id, qty) => setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))));

  const toggleFav = (id) => {
    const has = favs.includes(id);
    setFavs(has ? favs.filter((f) => f !== id) : [...favs, id]);
    toast(has ? 'Removed from favourites' : 'Saved to favourites');
  };

  const placeOrder = (details) => {
    const order = {
      id: 'NX-DEMO-' + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      items: lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price })),
      total: totals.total,
      discount: totals.discount,
      code: totals.discount ? code : '',
      ...details,
    };
    setOrders((o) => [order, ...o].slice(0, 10));
    setCart([]);
    setCode('');
    return order;
  };

  const reset = () => { setCart([]); setFavs([]); setCode(''); setOrders([]); setProfile({}); toast('Demo data cleared'); };

  const value = {
    lines, count, totals, code, setCode, add, setQty, favs, toggleFav, orders, placeOrder, profile, setProfile, reset,
    drawer, setDrawer, quick, setQuick, toasts, toast, money: inr,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
