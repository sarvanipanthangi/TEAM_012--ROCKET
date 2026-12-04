// Newsletter adapter. To go live, replace the body of `subscribe` with a POST to your
// email service, keeping the same { ok, message } result shape.
export const isEmail = (v) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim()) && v.length <= 254;

export async function subscribe(email) {
  if (!email.trim()) return { ok: false, message: 'Enter your email address.' };
  if (!isEmail(email)) return { ok: false, message: 'That doesn’t look like a valid email address.' };
  await new Promise((r) => setTimeout(r, 350));
  return { ok: true, message: 'You’re on the list. (Demo: nothing was actually sent.)' };
}
