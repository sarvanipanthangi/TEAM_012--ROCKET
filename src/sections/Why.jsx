import { useEffect, useRef, useState } from 'react';
import { SectionLabel, Reveal } from '../components/ui.jsx';
import { clamp, useInView, useReducedMotion, useScroll } from '../lib/hooks.js';

const TEXT = 'Technology should make life simpler, not shopping harder. At Nexora, every device is carefully selected, every product is genuine, and every experience is designed around you. No unnecessary noise. Just technology worth owning.';
const STATS = [
  { n: 24, unit: 'H', title: 'Dispatch window', note: 'Orders leave within a day.' },
  { n: 7, unit: ' DAYS', title: 'Replacement guarantee', note: 'Straightforward swaps.' },
  { n: 100, unit: '%', title: 'Genuine products', note: 'Factory sealed.' },
  { n: 6, unit: '', title: 'Curated departments', note: 'Nothing filler.' },
];
const GREY = [196, 194, 188];
const INK = [8, 8, 12];

function Stat({ stat }) {
  const [ref, inView] = useInView({ threshold: 0.5 });
  const still = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (still) { setV(stat.n); return; }
    let raf; const start = performance.now();
    const tick = (t) => {
      const k = clamp((t - start) / 1300);
      setV(Math.round(stat.n * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, still, stat.n]);
  return (
    <li ref={ref}>
      <p className="stat__n"><span aria-hidden="true">{v}<small>{stat.unit}</small></span><span className="sr-only">{stat.n}{stat.unit}</span></p>
      <h3>{stat.title}</h3>
      <p>{stat.note}</p>
    </li>
  );
}

export default function Why() {
  const para = useRef(null);
  const still = useReducedMotion();
  useScroll(() => {
    const el = para.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the paragraph's top is low in the viewport, 1 when its bottom passes the middle.
    const progress = still ? 1 : clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3));
    const words = el.children;
    const head = progress * (words.length + 3);
    for (let i = 0; i < words.length; i++) {
      const k = clamp((head - i) / 3);
      words[i].style.color = `rgb(${GREY.map((g, c) => Math.round(g + (INK[c] - g) * k)).join(',')})`;
    }
  }, [still]);

  return (
    <section className="why" data-theme="light" aria-labelledby="why-h">
      <SectionLabel>01 / WHY NEXORA</SectionLabel>
      <Reveal as="h2" id="why-h" className="why__title">Good tech. <br /><em>No guesswork.</em></Reveal>
      <p className="why__text" ref={para}>
        {TEXT.split(' ').map((w, i) => <span key={i}>{w} </span>)}
      </p>
      <ul className="stats">{STATS.map((s) => <Stat key={s.title} stat={s} />)}</ul>
      <p className="why__note">Service commitments shown here are sample terms for this demonstration.</p>
    </section>
  );
}
