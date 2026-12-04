import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { SectionLabel, Reveal, Magnetic } from '../components/ui.jsx';
import { OFFER } from '../config.js';
import { Link } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';

export function useCountdown(iso) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Date.parse(iso) - now);
  const s = Math.floor(left / 1000);
  return { done: left <= 0, parts: [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Minutes', Math.floor(s / 60) % 60], ['Seconds', s % 60]] };
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

export function CopyCode() {
  const [state, setState] = useState('idle');
  const { setCode } = useStore();
  const copy = async () => {
    const ok = await copyText(OFFER.code);
    setState(ok ? 'copied' : 'failed');
    if (ok) setCode(OFFER.code);
    setTimeout(() => setState('idle'), 2200);
  };
  return (
    <div className="code">
      <span className="code__value">{OFFER.code}</span>
      <button type="button" onClick={copy}><Icon name={state === 'copied' ? 'check' : 'copy'} size={18} /> Copy Code</button>
      <span className={`code__flash ${state !== 'idle' ? 'is-on' : ''}`} role="status">
        {state === 'copied' ? 'Copied!' : state === 'failed' ? 'Copy blocked. Select the code instead.' : ''}
      </span>
    </div>
  );
}

export default function Launch({ as: Title = 'h2' }) {
  const { done, parts } = useCountdown(OFFER.expiresAt);
  const until = new Date(OFFER.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  return (
    <section className="launch sheet" id="launch" tabIndex={-1} aria-labelledby="launch-h" data-theme="light">
      <div className="launch__box" data-theme="dark">
      <p className="launch__ghost" aria-hidden="true">{OFFER.percent}</p>
      <SectionLabel>05 / NEXORA LAUNCH SPECIAL</SectionLabel>
      <Reveal as={Title} id="launch-h" className="launch__title"><em>{OFFER.percent}% off</em> your first device.</Reveal>
      <div className="launch__grid">
        <div>
          <p>Our opening offer: 10% off one device on your first order, applied to the most expensive device in your cart. Accessories and PC parts are excluded.</p>
          <CopyCode />
          <Magnetic><Link to="/shop" className="btn btn--solid">Shop Now</Link></Magnetic>
        </div>
        <div>
          <p className="launch__closes">{done ? 'This offer has closed.' : 'Offer closes in'}</p>
          <div className="countdown" role="timer" aria-label={done ? 'Offer closed' : `Offer closes ${until}`}>
            {parts.map(([name, v]) => (
              <div key={name}><b>{String(v).padStart(2, '0')}</b><span>{name}</span></div>
            ))}
          </div>
          <p className="muted">Ends {until}, 23:59 IST. Demonstration offer.</p>
        </div>
      </div>
      </div>
    </section>
  );
}
