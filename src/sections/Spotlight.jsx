import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { SectionLabel } from '../components/ui.jsx';
import { SPOTLIGHT, byId, categoryById } from '../data/products.js';
import { Link, navigate } from '../lib/router.jsx';
import { clamp, parallax, useFrame, useMediaQuery } from '../lib/hooks.js';
import { inr } from '../lib/pricing.js';

const LAST = SPOTLIGHT.length - 1;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Colour at a fractional position between neighbouring products. */
const blend = (key, at) => {
  const i = Math.min(LAST - 1, Math.floor(at));
  const a = rgb(SPOTLIGHT[i][key]);
  const b = rgb(SPOTLIGHT[i + 1][key]);
  return `rgb(${a.map((v, c) => Math.round(v + (b[c] - v) * (at - i))).join(',')})`;
};

export default function Spotlight() {
  // Pin only where there is room and motion is welcome; otherwise it is a native swipe carousel.
  const pinned = useMediaQuery('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  const outer = useRef(null);
  const view = useRef(null);
  const track = useRef(null);
  const m = useRef({ travel: 0, hold: 0, x: null, centres: [], width: 1 });
  const [box, setBox] = useState({ travel: 0, hold: 0 });
  const [index, setIndex] = useState(0);

  // Distances come from the real content and viewport widths, re-measured on resize.
  useEffect(() => {
    const measure = () => {
      const travel = pinned ? Math.max(0, track.current.scrollWidth - view.current.clientWidth) : 0;
      const hold = pinned ? Math.round(window.innerHeight * 0.14) : 0; // brief rest at each end
      Object.assign(m.current, { travel, hold, x: null, width: view.current.clientWidth, centres: [...track.current.children].map((p) => p.offsetLeft + p.offsetWidth / 2) });
      setBox({ travel, hold });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(view.current); ro.observe(track.current);
    measure();
    if (!pinned) { track.current.style.transform = ''; outer.current.style.removeProperty('background-color'); }
    return () => ro.disconnect();
  }, [pinned]);

  const paint = (x, progress) => {
    const { width, centres } = m.current;
    const panels = track.current.children;
    for (let i = 0; i < panels.length; i++) {
      const off = clamp((centres[i] - x - width / 2) / width, -1, 1);
      panels[i].style.setProperty('--off', off.toFixed(4));
      panels[i].classList.toggle('is-near', Math.abs(off) < 0.52);
    }
    const at = progress * LAST;
    outer.current.style.setProperty('--progress', progress.toFixed(4));
    outer.current.style.setProperty('--glow', blend('glow', at));
    outer.current.style.backgroundColor = blend('tone', at);
    setIndex(Math.round(at));
  };

  // Scrub: the track eases toward the scroll position every frame, so wheel steps never jump.
  useFrame(outer, (dt) => {
    const st = m.current;
    if (!st.travel) return;
    const target = clamp(-outer.current.getBoundingClientRect().top - st.hold, 0, st.travel);
    if (st.x !== null && Math.abs(target - st.x) < 0.05) return;
    st.x = st.x === null ? target : st.x + (target - st.x) * (1 - Math.exp(-dt * 11));
    if (Math.abs(target - st.x) < 0.1) st.x = target;
    track.current.style.transform = `translate3d(${-st.x}px,0,0)`;
    paint(st.x, st.x / st.travel);
  }, pinned);

  const swipe = (e) => {
    if (pinned) return;
    const el = e.currentTarget;
    const max = el.scrollWidth - el.clientWidth;
    paint(el.scrollLeft, max ? el.scrollLeft / max : 0);
  };

  // Keyboard users tabbing to an off-screen panel get scrolled to it.
  const reveal = (i) => (e) => {
    if (!pinned || !m.current.travel || !e.target.matches(':focus-visible')) return;
    view.current.scrollLeft = 0;
    const top = outer.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + m.current.hold + (i / LAST) * m.current.travel });
  };

  const skip = () => {
    const next = outer.current.nextElementSibling;
    next?.scrollIntoView();
    next?.focus({ preventScroll: true });
  };

  return (
    <section ref={outer} className={`spot sheet ${pinned ? 'spot--pinned' : 'spot--swipe'}`} style={{ height: box.travel ? `calc(100svh + ${box.travel + box.hold * 2}px)` : undefined }} aria-labelledby="spot-h">
      <div className="spot__sticky">
        <header className="spot__head">
          <div>
            <SectionLabel>04 / THE SPOTLIGHT</SectionLabel>
            <h2 id="spot-h">Built to be <em>held.</em></h2>
          </div>
          <div className="spot__meta">
            <span>{String(index + 1).padStart(2, '0')} / {String(SPOTLIGHT.length).padStart(2, '0')}</span>
            <span className="spot__bar" aria-hidden="true"><i /></span>
            <button type="button" className="text-link" onClick={skip}>{pinned ? 'Skip section' : 'Swipe →'}</button>
          </div>
        </header>
        <div className="spot__view" ref={view} onScroll={swipe}>
          <div className="spot__track" ref={track}>
            {SPOTLIGHT.map((s, i) => {
              const p = byId[s.id];
              return (
                <article key={s.id} className="panel" style={{ '--light': s.glow }} onFocus={reveal(i)}>
                  <p className="panel__ghost" aria-hidden="true">{categoryById[p.category].name}</p>
                  <button type="button" className="panel__img" data-cursor="open" tabIndex={-1} aria-label={`Open ${p.name}`} onClick={() => navigate(`/product/${p.id}`)} {...parallax}>
                    <img src={p.image} alt={`${p.brand} ${p.name}, illustrative render`} loading="lazy" width="900" height="900" />
                  </button>
                  <div className="panel__text">
                    <p className="panel__name">{p.brand} · {p.name}</p>
                    <h3>{s.title}</h3>
                    <p className="panel__specs">{s.specs.join('  ·  ')}</p>
                    <div className="panel__buy">
                      <strong>{inr(p.price)}</strong>
                      <Link to={`/product/${p.id}`} className="text-link">Discover Product <Icon name="right" size={16} /></Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
