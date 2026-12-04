// Minimal hash router: works on any static host, from file://, and inside previews.
import { useSyncExternalStore } from 'react';

const read = () => window.location.hash.slice(1) || '/';
const listeners = new Set();
let current = read();
const emit = () => { current = read(); listeners.forEach((l) => l()); };
window.addEventListener('hashchange', emit);

export function navigate(to, { replace = false } = {}) {
  if (to === current) { window.dispatchEvent(new CustomEvent('nx:samepage', { detail: to })); return; }
  if (replace) {
    // Some sandboxed frames refuse replaceState; fall back to a normal hash change.
    try { window.history.replaceState(null, '', '#' + to); emit(); } catch { window.location.hash = to; }
  }
  else window.location.hash = to;
}

export function useRoute() {
  const raw = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => current);
  const [path, query = ''] = raw.split('?');
  return { raw, path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(query) };
}

export function Link({ to, children, onClick, ...rest }) {
  return (
    <a
      href={'#' + to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
