import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export function useMediaQuery(q) {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => window.matchMedia(q).matches,
  );
}
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** True once the element has entered the viewport. */
export function useInView({ threshold = 0.2, once = true } = {}) {
  const ref = useRef(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { set(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { set(true); if (once) io.disconnect(); } else if (!once) set(false);
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return [ref, inView];
}

// One shared scroll/resize ticker so every scroll effect reads layout once per frame.
const subs = new Set();
let queued = false;
const flush = () => { queued = false; subs.forEach((f) => f()); };
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(flush); } };
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);

export function useScroll(fn, deps = []) {
  useEffect(() => {
    subs.add(fn); fn();
    return () => { subs.delete(fn); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/** requestAnimationFrame loop that only runs while the element is on screen. */
export function useFrame(ref, fn, enabled = true) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    if (!enabled || !ref.current) return;
    let id = 0; let last = 0; let visible = false;
    const tick = (t) => { const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; cb.current(dt, t); id = requestAnimationFrame(tick); };
    const start = () => { if (!id && visible && !document.hidden) { last = 0; id = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(id); id = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
    io.observe(ref.current);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    return () => { stop(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [ref, enabled]);
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Writes pointer position (-0.5..0.5) to --px / --py for CSS parallax. */
export const parallax = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--px', 0);
    e.currentTarget.style.setProperty('--py', 0);
  },
};
