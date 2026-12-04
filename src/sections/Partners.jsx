import { useRef, useState } from 'react';
import { SectionLabel, Reveal } from '../components/ui.jsx';
import { Link } from '../lib/router.jsx';
import { useFrame, useReducedMotion } from '../lib/hooks.js';

const BRANDS = ['Sony', 'Samsung', 'OnePlus', 'Apple', 'ASUS', 'Lenovo', 'Dell', 'HP', 'Bose', 'Logitech', 'JBL', 'Nothing'];

function Row({ brands, dir }) {
  const ref = useRef(null);
  const track = useRef(null);
  const s = useRef({ x: 0, v: 1, hold: false });
  const [on, setOn] = useState(null);
  const still = useReducedMotion();
  useFrame(ref, (dt) => {
    const st = s.current;
    st.v += ((st.hold ? 0 : 1) - st.v) * Math.min(1, dt * (st.hold ? 14 : 3)); // ease to a stop and back
    if (st.hold && st.v < 0.01) st.v = 0;
    const w = track.current.firstElementChild.offsetWidth;
    if (!w) return;
    st.x = (st.x + 60 * st.v * dt) % w;
    track.current.style.transform = `translate3d(${dir > 0 ? st.x - w : -st.x}px,0,0)`;
  }, !still);
  const hold = (v) => {
    s.current.hold = v;
    if (!v) { setOn(null); ref.current.scrollLeft = 0; }
  };
  // Keyboard focus: rewind the track to its first copy and scroll the row to the focused brand.
  const bringIntoView = (el) => {
    if (still || !el.matches(':focus-visible')) return;
    const width = track.current.firstElementChild.offsetWidth;
    s.current.x = dir > 0 ? width : 0;
    track.current.style.transform = 'translate3d(0,0,0)';
    ref.current.scrollLeft = 0;
    const left = el.getBoundingClientRect().left - ref.current.getBoundingClientRect().left;
    if (left < 0 || left + el.offsetWidth > ref.current.clientWidth) ref.current.scrollLeft = left - 24;
  };
  return (
    <div className="partners__row" ref={ref} onPointerEnter={() => hold(true)} onPointerLeave={() => hold(false)} onFocus={() => hold(true)} onBlur={() => hold(false)}>
      <div className="partners__track" ref={track}>
        {[0, 1, 2].map((copy) => (
          <div className="partners__group" key={copy} aria-hidden={copy > 0 || undefined}>
            {brands.map((b) => (
              <Link key={b} to={`/shop?brand=${b}`} className={on === `${copy}${b}` ? 'is-on' : ''} tabIndex={copy ? -1 : 0} onPointerEnter={() => setOn(`${copy}${b}`)} onPointerLeave={() => setOn(null)}
                onFocus={(e) => { setOn(`${copy}${b}`); bringIntoView(e.target); }}>
                {b}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Partners() {
  return (
    <section className="partners" data-theme="light" aria-labelledby="partners-h" tabIndex={-1}>
      <SectionLabel>06 / AUTHORIZED PARTNERS</SectionLabel>
      <Reveal as="h2" id="partners-h" className="display">The names behind the <em>next.</em></Reveal>
      <Row brands={BRANDS} dir={-1} />
      <p className="partners__note">Illustrative brands for this prototype. No commercial authorization or affiliation is claimed. Confirm partnerships before any production use.</p>
    </section>
  );
}
