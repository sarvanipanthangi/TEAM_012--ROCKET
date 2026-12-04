// Central catalogue. Edit prices, stock, badges and collections here.
// All prices, specifications and availability are SAMPLE DATA for demonstration.
// Images are original unbranded renders; swap `image` for licensed photography.
import { IMG } from './images.js';

export const CATEGORIES = [
  { id: 'smartphones', name: 'Smartphones', line: 'Cameras that keep up. Batteries that last the day.', short: 'Pocket flagships', image: IMG['phone-violet'], tint: '#896abd' },
  { id: 'laptops', name: 'Laptops', line: 'Thin machines with serious range.', short: 'Work, unplugged', image: IMG['laptop-graphite'], tint: '#7571ba' },
  { id: 'headphones', name: 'Headphones', line: 'Quiet the room. Keep the detail.', short: 'Silence, engineered', image: IMG['headphones-graphite'], tint: '#9164b9' },
  { id: 'smartwatches', name: 'Smartwatches', line: 'Health, time and replies at a glance.', short: 'Wrist intelligence', image: IMG['watch-silver'], tint: '#9c55a4' },
  { id: 'tablets', name: 'Tablets', line: 'A canvas that folds into your day.', short: 'Draw, read, watch', image: IMG['tablet-violet'], tint: '#7858a9' },
  { id: 'accessories', name: 'Accessories', line: 'Power, input and sound for the desk and beyond.', short: 'The finishing kit', image: IMG['keyboard-graphite'], tint: '#a781cb' },
];

// [id, category, brand, name, spec, price, mrp, image, extra]
const rows = [
  ['iphone-17', 'smartphones', 'Apple', 'iPhone 17', '256 GB · 6.3″ OLED · 48 MP', 82900, 0, 'phone-silver', { picks: 1, trend: 1, badge: 'Bestseller' }],
  ['iphone-17-pro', 'smartphones', 'Apple', 'iPhone 17 Pro', '256 GB · A19 Pro · Triple camera', 134900, 0, 'phone-sand', { trend: 1, fresh: 1, badge: 'New' }],
  ['galaxy-s25-ultra', 'smartphones', 'Samsung', 'Galaxy S25 Ultra', '12 GB + 256 GB · 200 MP · S Pen', 109999, 129999, 'phone-graphite', { picks: 1, trend: 1 }],
  ['oneplus-13', 'smartphones', 'OnePlus', 'OnePlus 13', '12 GB + 256 GB · 6000 mAh', 64999, 69999, 'phone-violet', { picks: 1, trend: 1 }],
  ['oneplus-nord-5', 'smartphones', 'OnePlus', 'OnePlus Nord 5', '8 GB + 256 GB · 144 Hz AMOLED', 31999, 34999, 'phone-sand', { fresh: 1 }],
  ['nothing-phone-3a', 'smartphones', 'Nothing', 'Phone (3a)', '8 GB + 128 GB · Glyph lights', 22999, 24999, 'phone-silver', { trend: 1 }],

  ['macbook-air-13', 'laptops', 'Apple', 'MacBook Air 13″', 'M4 · 16 GB · 256 GB SSD', 94900, 99900, 'laptop-silver', { picks: 1, trend: 1, badge: 'Editor’s pick' }],
  ['zenbook-14', 'laptops', 'ASUS', 'Zenbook 14 OLED', 'Core Ultra 7 · 16 GB · 1 TB', 99990, 119990, 'laptop-graphite', { picks: 1 }],
  ['xps-13', 'laptops', 'Dell', 'XPS 13', 'Core Ultra 7 · 16 GB · 512 GB', 129990, 144990, 'laptop-graphite', {}],
  ['spectre-x360', 'laptops', 'HP', 'Spectre x360 14', '2-in-1 · OLED touch · 16 GB', 149999, 169999, 'laptop-violet', { fresh: 1 }],
  ['yoga-slim-7i', 'laptops', 'Lenovo', 'Yoga Slim 7i', '14″ · 16 GB · 512 GB', 84990, 99990, 'laptop-silver', {}],

  ['wh-1000xm6', 'headphones', 'Sony', 'WH-1000XM6', 'Noise cancelling · 30 h battery', 39990, 44990, 'headphones-graphite', { picks: 1, trend: 1, fresh: 1, badge: 'Top rated pick' }],
  ['wh-1000xm5', 'headphones', 'Sony', 'WH-1000XM5', 'Noise cancelling · 30 h battery', 26990, 34990, 'headphones-sand', { trend: 1 }],
  ['qc-ultra', 'headphones', 'Bose', 'QuietComfort Ultra', 'Immersive audio · 24 h', 32900, 35900, 'headphones-sand', { picks: 1 }],
  ['jbl-770nc', 'headphones', 'JBL', 'Live 770NC', 'Adaptive ANC · up to 65 h', 7999, 11999, 'headphones-violet', {}],

  ['watch-series-11', 'smartwatches', 'Apple', 'Apple Watch Series 11', '46 mm · GPS · Health sensors', 49900, 0, 'watch-graphite', { picks: 1, trend: 1, fresh: 1, badge: 'New' }],
  ['galaxy-watch8', 'smartwatches', 'Samsung', 'Galaxy Watch8', '44 mm · BT · Sleep coaching', 32999, 36999, 'watch-silver', { fresh: 1 }],
  ['oneplus-watch-3', 'smartwatches', 'OnePlus', 'OnePlus Watch 3', 'Titanium bezel · multi-day battery', 29999, 34999, 'watch-violet', { trend: 1 }],

  ['ipad-air-11', 'tablets', 'Apple', 'iPad Air 11″', 'M3 · 128 GB · Wi-Fi', 54900, 59900, 'tablet-silver', { picks: 1 }],
  ['galaxy-tab-s10-plus', 'tablets', 'Samsung', 'Galaxy Tab S10+', '12.4″ AMOLED · S Pen included', 79999, 90999, 'tablet-graphite', { trend: 1, fresh: 1 }],
  ['lenovo-tab-p12', 'tablets', 'Lenovo', 'Tab P12', '12.7″ 3K · Quad speakers', 26999, 34999, 'tablet-violet', {}],

  ['mx-master-3s', 'accessories', 'Logitech', 'MX Master 3S', '8K DPI · quiet clicks · USB-C', 9495, 10995, 'mouse-graphite', { picks: 1, badge: 'Desk essential' }],
  ['mx-keys-s', 'accessories', 'Logitech', 'MX Keys S', 'Backlit · multi-device', 11995, 12995, 'keyboard-graphite', { fresh: 1 }],
  ['samsung-45w', 'accessories', 'Samsung', '45W Power Adapter', 'USB-C PD · cable included', 2999, 3499, 'charger-graphite', { trend: 1 }],
  ['apple-35w', 'accessories', 'Apple', '35W Compact Charger', 'USB-C · travel size', 5800, 0, 'charger-silver', {}],
  ['nothing-ear', 'accessories', 'Nothing', 'Ear', 'ANC earbuds · hi-res codecs', 8999, 11999, 'earbuds-silver', { fresh: 1, picks: 1 }],
  ['jbl-flip-6', 'accessories', 'JBL', 'Flip 6', 'IP67 · 12 h playtime', 9999, 14999, 'speaker-violet', { trend: 1, stock: 0 }],
];

const ABOUT = {
  smartphones: 'A daily driver chosen for its screen, camera consistency and long software life.',
  laptops: 'Portable enough to carry all day, capable enough to keep a full workspace open.',
  headphones: 'Comfortable over long sessions, with noise control that earns its keep on commutes.',
  smartwatches: 'Fitness, sleep and notifications without reaching for your phone.',
  tablets: 'A large, bright canvas for notes, drawing and films.',
  accessories: 'Small upgrades that make the whole setup feel finished.',
};

export const PRODUCTS = rows.map(([id, category, brand, name, spec, price, mrp, image, x], i) => ({
  id, category, brand, name, spec, price,
  mrp: mrp > price ? mrp : null,
  discount: mrp > price ? Math.round((1 - price / mrp) * 100) : 0,
  image: IMG[image],
  badge: x.stock === 0 ? 'Sold out' : x.badge || null,
  collections: [x.picks && 'picks', x.trend && 'trending', x.fresh && 'new'].filter(Boolean),
  inStock: x.stock !== 0,
  added: (x.fresh ? 1000 : 0) + i,
  popularity: (x.trend ? 100 : 0) + (x.picks ? 50 : 0) + (rows.length - i),
  about: ABOUT[category],
}));

export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const SPOTLIGHT = [
  { id: 'iphone-17-pro', title: 'The camera you stop noticing.', tone: '#15121d', glow: '#7b64a8', specs: ['6.3″ ProMotion', 'A19 Pro', 'Triple 48 MP'] },
  { id: 'macbook-air-13', title: 'All day. Barely there.', tone: '#10131c', glow: '#5d6aa1', specs: ['M4 chip', '16 GB memory', '13.6″ display'] },
  { id: 'wh-1000xm6', title: 'Turn the world down.', tone: '#16101a', glow: '#805895', specs: ['Adaptive ANC', '30 h battery', 'Multipoint'] },
  { id: 'watch-series-11', title: 'Quietly keeping score.', tone: '#170f16', glow: '#8d527a', specs: ['46 mm case', 'Sleep insights', 'GPS'] },
  { id: 'galaxy-tab-s10-plus', title: 'A sketchbook with a processor.', tone: '#13131f', glow: '#6c66a9', specs: ['12.4″ AMOLED', 'S Pen in box', '12 GB memory'] },
  { id: 'mx-keys-s', title: 'Type like you mean it.', tone: '#101016', glow: '#726b88', specs: ['Smart backlight', 'Three devices', 'USB-C'] },
];
