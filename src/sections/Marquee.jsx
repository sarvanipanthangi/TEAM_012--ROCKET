import { useRef } from 'react';
import { useFrame, useReducedMotion } from '../lib/hooks.js';

// dir: 1 moves left-to-right, -1 moves right-to-left.
function Row({ words, dir, boost }) {
  const row = useRef(null);
  const track = useRef(null);
  const x = useRef(0);
  const still = useReducedMotion();
  useFrame(row, (dt) => {
    const width = track.current.firstElementChild.offsetWidth;
    if (!width) return;
    x.current = (x.current + (70 + boost.current) * dt) % width;
    track.current.style.transform = `translate3d(${dir > 0 ? x.current - width : -x.current}px,0,0)`;
  }, !still);
  const group = (k) => (
    <span className="bigrow__group" key={k}>
      {[...words, ...words].map((w, i) => <span key={i}><span className={i % 2 ? 'outline' : ''}>{w}</span><b>✦</b></span>)}
    </span>
  );
  return (
    <div className="bigrow" ref={row}>
      <div className="bigrow__track" ref={track}>{[0, 1, 2].map(group)}</div>
    </div>
  );
}

export default function DoubleMarquee() {
  const ref = useRef(null);
  const boost = useRef(0);
  const last = useRef(window.scrollY);
  const still = useReducedMotion();
  useFrame(ref, () => {
    const y = window.scrollY;
    const speed = Math.min(420, Math.abs(y - last.current) * 11);
    last.current = y;
    boost.current += (speed - boost.current) * 0.08;
  }, !still);
  return (
    <section ref={ref} className="marquees sheet" data-theme="light" aria-label="Next-gen tech, no compromise. Built for tomorrow, discover more.">
      <div aria-hidden="true">
        <Row words={['Next-gen tech', 'No compromise']} dir={1} boost={boost} />
        <Row words={['Built for tomorrow', 'Discover more']} dir={-1} boost={boost} />
      </div>
    </section>
  );
}
