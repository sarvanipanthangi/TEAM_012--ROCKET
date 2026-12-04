import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useInView, useReducedMotion } from '../lib/hooks.js';

/** Staggered entrance. */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, style, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.12 });
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'is-in' : ''} ${className}`} style={{ '--delay': delay + 'ms', ...style }} {...rest}>
      {children}
    </Tag>
  );
}

/** Wraps a button or link so it leans toward the pointer. */
export function Magnetic({ children, strength = 0.28 }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
  };
  return (
    <span className="magnetic" ref={ref} onPointerMove={move} onPointerLeave={() => { ref.current.style.transform = ''; }}>
      {children}
    </span>
  );
}

export const SectionLabel = ({ children }) => <p className="label">{children}</p>;

let locks = 0;
/** Accessible overlay: focus trap, Escape, scroll lock, inert background, focus restore. */
export function Overlay({ onClose, label, className = '', children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    const shell = document.getElementById('shell');
    if (locks++ === 0) { document.documentElement.classList.add('locked'); shell?.setAttribute('inert', ''); }
    const el = panel.current;
    (el.querySelector('[data-autofocus]') || el).focus();
    const key = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')];
      if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      if (--locks === 0) { document.documentElement.classList.remove('locked'); shell?.removeAttribute('inert'); }
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <div className={`overlay ${className}`}>
      <div className="overlay__scrim" onClick={onClose} aria-hidden="true" />
      <div className="overlay__panel" role="dialog" aria-modal="true" aria-label={label} ref={panel} tabIndex={-1}>{children}</div>
    </div>,
    document.body,
  );
}
