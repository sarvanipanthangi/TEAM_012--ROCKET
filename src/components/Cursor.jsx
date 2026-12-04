import { useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '../lib/hooks.js';

const LABELS = { explore: 'EXPLORE', open: 'OPEN' };

export default function Cursor() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const still = useReducedMotion();
  const enabled = fine && !still;
  const dot = useRef(null);
  const trail = useRef(null);
  const [state, setState] = useState({ mode: 'default', light: false, visible: false });

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    const target = { x: -100, y: -100 };
    const a = { x: -100, y: -100 };
    const b = { x: -100, y: -100 };
    let raf = 0; let el = null;

    const classify = () => {
      const hit = el?.closest?.('[data-cursor], input, textarea, select, a, button, label, [role="button"]');
      let mode = 'default';
      if (hit) {
        if (hit.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select')) mode = 'text';
        else mode = hit.dataset.cursor || 'link';
      }
      // A real control inside a labelled area (e.g. a button on a spotlight panel) wins.
      const control = el?.closest?.('button, a');
      if ((mode === 'open' || mode === 'explore') && control && control !== hit && hit.contains(control) && !control.dataset.cursor) mode = 'link';
      const light = el?.closest?.('[data-theme]')?.dataset.theme === 'light';
      setState((s) => (s.mode === mode && s.light === light && s.visible ? s : { mode, light, visible: true }));
    };
    const loop = () => {
      a.x += (target.x - a.x) * 0.32; a.y += (target.y - a.y) * 0.32;
      b.x += (target.x - b.x) * 0.13; b.y += (target.y - b.y) * 0.13;
      if (dot.current) dot.current.style.transform = `translate3d(${a.x}px, ${a.y}px, 0)`;
      if (trail.current) trail.current.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
      raf = Math.abs(target.x - b.x) + Math.abs(target.y - b.y) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX; target.y = e.clientY; el = e.target;
      classify();
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const rescan = () => { el = document.elementFromPoint(target.x, target.y); if (el) classify(); };
    const leave = () => setState((s) => ({ ...s, visible: false }));
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', rescan, { passive: true });
    window.addEventListener('hashchange', rescan);
    root.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', rescan);
      window.removeEventListener('hashchange', rescan);
      root.removeEventListener('mouseleave', leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  const cls = `is-${state.mode} ${state.light ? 'on-light' : ''} ${state.visible ? 'is-visible' : ''}`;
  return (
    <div aria-hidden="true">
      <div ref={trail} className={`cursor-trail ${cls}`}><i /></div>
      <div ref={dot} className={`cursor ${cls}`}><i><span>{LABELS[state.mode] || ''}</span></i></div>
    </div>
  );
}
