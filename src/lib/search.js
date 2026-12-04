import { PRODUCTS, categoryById } from '../data/products.js';

/** Every word typed must appear somewhere in the product text. */
export function searchProducts(query, list = PRODUCTS) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter((p) => {
    const hay = `${p.brand} ${p.name} ${p.spec} ${categoryById[p.category]?.name} ${p.category}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
