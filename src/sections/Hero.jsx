import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Magnetic } from '../components/ui.jsx';
import { CATEGORIES } from '../data/products.js';
import { PHOTOS } from '../data/photos.js';
import { Link, navigate } from '../lib/router.jsx';
import { useFrame, useReducedMotion } from '../lib/hooks.js';

const N = CATEGORIES.length;
const mod = (n) => ((n % N) + N) % N;
const INTERVAL = 4500;
const pad = (n) => String(n).padStart(2, '0');

// *asterisks* mark the italic words.
const TAGLINES = {
  smartphones: '*Pocket-sized* flagships.',
  laptops: 'Silicon that *thinks* faster.',
  headphones: '*Silence,* engineered.',
  smartwatches: 'Time, *reimagined.*',
  tablets: '*Canvas* meets compute.',
  accessories: 'The details that *matter.*',
};
const emphasise = (text) => text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

/** Stacks the outgoing and incoming content so one masks out while the other masks in. */
function Swap({ index, render, className }) {
  const [state, setState] = useState({ now: index, before: null });
  if (state.now !== index) setState({ now: index, before: state.now });
  return (
    <div className={`swap ${className}`}>
      {state.before !== null && state.before !== state.now && <div className="swap__out" key={'o' + state.before} aria-hidden="true" inert="">{render(state.before)}</div>}
      <div className={state.before === null ? undefined : 'swap__in'} key={'i' + state.now}>{render(state.now)}</div>
    </div>
  );
}

export default function Hero({ onExplore }) {
  const still = useReducedMotion();
  const section = useRef(null);
  const stage = useRef(null);
  const cards = useRef([]);
  const bars = useRef([]);
  const timeline = useRef(null);
  const s = useRef({ pos: 0, target: 0, elapsed: 0, drag: null, moved: 0, mx: 0, my: 0, tx: 0, ty: 0, over: false, focus: false, width: 700, height: 500, time: 0 });
  // One source of truth: text, orbit and timeline all follow `active`.
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [paused, setPaused] = useState(false);

  const select = useCallback((index) => {
    if (index === activeRef.current) return;
    activeRef.current = index;
    bars.current.forEach((b) => b && (b.style.transform = ''));
    setActive(index);
  }, []);

  const draw = useCallback(() => {
    const st = s.current;
    const narrow = st.width < 620;
    const card = cards.current[0]?.offsetWidth || 240;
    const rx = Math.max(card * 0.7, (st.width - card * 0.74) / 2);
    cards.current.forEach((el, i) => {
      if (!el) return;
      const a = ((i - st.pos) / N) * Math.PI * 2;
      const depth = (Math.cos(a) + 1) / 2; // 0 back, 1 front
      const float = still ? 0 : Math.sin(st.time * 0.9 + i * 1.7) * 7;
      const x = Math.sin(a) * rx;
      const y = -(1 - depth) * (narrow ? 74 : st.height * 0.22) + float + (narrow ? 16 : 28);
      const z = (depth - 1) * (narrow ? 260 : 420);
      el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${-Math.sin(a) * 34}deg)`;
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.setProperty('--dim', ((1 - depth) * 0.68).toFixed(3));
      el.classList.toggle('is-front', i === mod(Math.round(st.pos)));
    });
    stage.current.style.setProperty('--rx', `${(-st.my * 7).toFixed(2)}deg`);
    stage.current.style.setProperty('--ry', `${(st.mx * 9).toFixed(2)}deg`);
  }, [still]);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { s.current.width = e.contentRect.width; s.current.height = e.contentRect.height; draw(); });
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, [draw]);

  const goTo = useCallback((index) => {
    const st = s.current;
    const from = Math.round(st.target);
    let delta = mod(index - from);
    if (delta > N / 2) delta -= N;
    st.target = from + delta;
    st.elapsed = 0;
    select(mod(st.target));
    if (still) { st.pos = st.target; draw(); }
  }, [draw, select, still]);
  const step = (d) => goTo(mod(Math.round(s.current.target) + d));

  useFrame(section, (dt) => {
    const st = s.current;
    st.time += dt;
    // Interaction freezes the timer; it resumes from the same point afterwards.
    if (!paused && !st.over && !st.focus && !st.drag) {
      st.elapsed += dt * 1000;
      if (st.elapsed >= INTERVAL) goTo(mod(Math.round(st.target) + 1));
    }
    const bar = bars.current[activeRef.current];
    if (bar) bar.style.transform = `scaleX(${Math.min(1, st.elapsed / INTERVAL)})`;
    st.pos += (st.target - st.pos) * (1 - Math.exp(-dt * (st.drag ? 18 : 4.6)));
    st.mx += (st.tx - st.mx) * 0.05;
    st.my += (st.ty - st.my) * 0.05;
    draw();
  }, !still);

  // On narrow screens keep the active chapter in view without moving the page.
  useEffect(() => {
    const list = timeline.current;
    const item = list.children[active];
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: item.offsetLeft - list.offsetLeft - 20, behavior: still ? 'auto' : 'smooth' });
  }, [active, still]);

  const down = (e) => {
    if (e.button > 0) return;
    s.current.drag = { x: e.clientX, from: s.current.pos, last: e.clientX, t: e.timeStamp, v: 0, id: e.pointerId };
    s.current.moved = 0;
  };
  const move = (e) => {
    const st = s.current;
    const d = st.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    st.moved = Math.max(st.moved, Math.abs(dx));
    if (st.moved <= 6) return;
    if (!stage.current.hasPointerCapture(d.id)) stage.current.setPointerCapture(d.id);
    st.target = d.from - dx / Math.max(150, st.width * 0.3);
    d.v = (e.clientX - d.last) / Math.max(1, e.timeStamp - d.t);
    d.last = e.clientX; d.t = e.timeStamp;
    select(mod(Math.round(st.target)));
    if (still) { st.pos = st.target; draw(); }
  };
  const up = () => {
    const st = s.current;
    if (!st.drag) return;
    if (st.moved > 6) {
      const fling = Math.max(-1, Math.min(1, -st.drag.v * 0.6));
      st.target = Math.round(st.target + fling);
      st.elapsed = 0;
      select(mod(st.target));
      if (still) { st.pos = st.target; draw(); }
    }
    st.drag = null;
  };

  const cat = CATEGORIES[active];
  return (
    <section
      ref={section}
      className="hero"
      aria-label="Featured departments"
      style={{ '--tint': cat.tint }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || still) return;
        const r = section.current.getBoundingClientRect();
        s.current.tx = (e.clientX - r.left) / r.width - 0.5;
        s.current.ty = (e.clientY - r.top) / r.height - 0.5;
      }}
      onPointerLeave={() => { s.current.tx = 0; s.current.ty = 0; }}
    >
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__copy">
        <h1 className="hero__eyebrow">The next era of tech.</h1>
        <Swap
          index={active}
          className="hero__chapter"
          render={(i) => {
            const c = CATEGORIES[i];
            return (
              <>
                <p className="hero__index"><span>{pad(i + 1)}</span> / {pad(N)}</p>
                <h2 className="hero__title"><span>{c.name}</span></h2>
                <p className="hero__tagline"><span>{emphasise(TAGLINES[c.id])}</span></p>
                <p className="hero__cta">
                  <Link to={`/shop/${c.id}`} className="btn btn--solid">Explore {c.name.toLowerCase()} <Icon name="right" size={16} /></Link>
                </p>
              </>
            );
          }}
        />
        <Magnetic><button type="button" className="text-link hero__all" onClick={onExplore}>See all six departments</button></Magnetic>
      </div>

      <div
        ref={stage}
        className="orbit"
        role="group"
        aria-roledescription="carousel"
        aria-label="Product categories. Use left and right arrow keys to rotate."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={(e) => { s.current.over = false; if (e.pointerType === 'mouse') up(); }}
        onFocus={(e) => { s.current.focus = e.target.matches(':focus-visible'); }}
        onBlur={() => { s.current.focus = false; }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          step(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <div className="orbit__space">
          {CATEGORIES.map((c, i) => (
            <button
              type="button"
              key={c.id}
              ref={(el) => { cards.current[i] = el; }}
              className="orbit__card"
              data-cursor={i === active ? 'explore' : undefined}
              aria-label={i === active ? `Open ${c.name}` : `Bring ${c.name} to the front`}
              onDragStart={(e) => e.preventDefault()}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') s.current.over = true; }}
              onPointerLeave={() => { s.current.over = false; }}
              onClick={() => {
                if (s.current.moved > 6) return;
                if (i === activeRef.current) navigate(`/shop/${c.id}`);
                else goTo(i);
              }}
            >
              <img src={PHOTOS[c.id]} alt={`${c.name}: photograph`} draggable="false" width="900" height="900" />
              <span className="orbit__label"><small>{pad(i + 1)}</small>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="timeline">
        <ol ref={timeline} aria-label="Choose a category">
          {CATEGORIES.map((c, i) => (
            <li key={c.id}>
              <button type="button" className={i === active ? 'is-on' : ''} aria-current={i === active} aria-label={`Show ${c.name}`} onClick={() => goTo(i)}>
                <span className="timeline__bar" aria-hidden="true"><i ref={(el) => { bars.current[i] = el; }} /></span>
                <small>{pad(i + 1)}</small>
                <span>{c.name}</span>
              </button>
            </li>
          ))}
        </ol>
        {!still && (
          <button type="button" className="timeline__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Start automatic rotation' : 'Pause automatic rotation'} aria-pressed={paused}>
            <Icon name={paused ? 'play' : 'pause'} size={14} />
          </button>
        )}
      </div>
    </section>
  );
}
