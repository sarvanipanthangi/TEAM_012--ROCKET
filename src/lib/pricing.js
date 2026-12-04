// Pure pricing and PC compatibility logic (covered by scripts/test-logic.mjs).
export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export const offerActive = (offer, now = Date.now()) => now < Date.parse(offer.expiresAt);

/** lines: [{ price, qty, category }]. The launch code discounts ONE unit of the priciest device. */
export function cartTotals(lines, { code, offer, shipping, usedCodes = [], now = Date.now() }) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  let discount = 0;
  let error = null;
  if (code) {
    const devices = lines.filter((l) => l.category !== 'accessories' && l.category !== 'pc');
    if (code !== offer.code) error = 'That code is not recognised.';
    else if (!offerActive(offer, now)) error = 'This offer has closed.';
    else if (usedCodes.includes(code)) error = 'This first-device code has already been used on a demo order.';
    else if (!devices.length) error = 'Add a device to use this code. Accessories and PC parts are not eligible.';
    else discount = Math.round((Math.max(...devices.map((d) => d.price)) * offer.percent) / 100);
  }
  const delivery = !lines.length || subtotal - discount >= shipping.freeAbove ? 0 : shipping.fee;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery, error };
}

export function checkBuild(sel) {
  const errors = [];
  const warnings = [];
  const { cpu, gpu, motherboard: mb, ram, storage, psu } = sel;
  const box = sel.case;
  if (cpu && mb && cpu.socket !== mb.socket) errors.push(`${cpu.name} uses socket ${cpu.socket}, but this motherboard is ${mb.socket}.`);
  if (ram && mb && ram.ramType !== mb.ramType) errors.push(`This motherboard takes ${mb.ramType}; the selected memory is ${ram.ramType}.`);
  if (box && mb && !box.fits.includes(mb.form)) errors.push(`An ${mb.form} motherboard will not fit this case.`);
  if (box && gpu && gpu.length > box.maxGpu) errors.push(`The graphics card is ${gpu.length} mm long; this case fits up to ${box.maxGpu} mm.`);
  if (cpu && !cpu.igpu && !gpu) errors.push(`${cpu.name} has no integrated graphics. Add a graphics card.`);
  const watts = [cpu, gpu, ram, storage].reduce((s, p) => s + (p?.watts || 0), 0) + (mb ? 50 : 0);
  if (psu && watts > psu.capacity) errors.push(`Estimated draw (${watts} W) exceeds the ${psu.capacity} W power supply.`);
  else if (psu && watts * 1.3 > psu.capacity) warnings.push(`Little headroom: about ${watts} W estimated on a ${psu.capacity} W supply. Aim for 30% spare.`);
  return { errors, warnings, watts };
}
