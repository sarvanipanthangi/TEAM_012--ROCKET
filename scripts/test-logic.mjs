import assert from 'node:assert/strict';
import { cartTotals, checkBuild } from '../src/lib/pricing.js';
import { PC_PARTS } from '../src/data/pcParts.js';

const offer = { code: 'NEXORA10', percent: 10, expiresAt: '2026-12-31T23:59:59+05:30' };
const shipping = { freeAbove: 4999, fee: 149 };
const base = { offer, shipping, now: Date.parse('2026-12-01T00:00:00Z') };
const phone = { price: 80000, qty: 2, category: 'smartphones' };
const plug = { price: 3000, qty: 1, category: 'accessories' };

assert.equal(cartTotals([phone, plug], { ...base, code: 'NEXORA10' }).discount, 8000, 'one device unit only');
assert.equal(cartTotals([phone, plug], { ...base, code: 'NEXORA10' }).total, 155000);
assert.ok(cartTotals([plug], { ...base, code: 'NEXORA10' }).error, 'accessory-only rejected');
assert.ok(cartTotals([phone], { ...base, code: 'NOPE' }).error);
assert.ok(cartTotals([phone], { ...base, code: 'NEXORA10', now: Date.parse('2027-02-01') }).error, 'expired');
assert.ok(cartTotals([phone], { ...base, code: 'NEXORA10', usedCodes: ['NEXORA10'] }).error, 'used');
assert.equal(cartTotals([plug], base).delivery, 149);
assert.equal(cartTotals([], base).total, 0);

const pick = (slot, id) => PC_PARTS[slot].find((p) => p.id === id);
assert.ok(checkBuild({ cpu: pick('cpu', 'r5-7600'), motherboard: pick('motherboard', 'z790') }).errors.length);
assert.ok(checkBuild({ motherboard: pick('motherboard', 'b650m'), ram: pick('ram', 'd4-16') }).errors.length);
assert.ok(checkBuild({ cpu: pick('cpu', 'i5-14400f') }).errors.length, 'needs GPU');
assert.ok(checkBuild({ cpu: pick('cpu', 'i7-14700k'), gpu: pick('gpu', 'rtx4080s'), psu: pick('psu', 'p450') }).errors.length);
assert.equal(checkBuild({ cpu: pick('cpu', 'r5-7600'), motherboard: pick('motherboard', 'b650m'), ram: pick('ram', 'd5-16'), psu: pick('psu', 'p650'), case: pick('case', 'compact') }).errors.length, 0);
console.log('All pricing and compatibility checks passed.');
