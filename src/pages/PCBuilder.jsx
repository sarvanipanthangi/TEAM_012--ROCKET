import { useEffect, useState } from 'react';
import { SectionLabel } from '../components/ui.jsx';
import { PC_PARTS, PC_SLOTS } from '../data/pcParts.js';
import { checkBuild, inr } from '../lib/pricing.js';
import { load, useStore } from '../store/store.jsx';

export default function PCBuilder() {
  const { add, setDrawer } = useStore();
  const [ids, setIds] = useState(() => load('build', {}));
  useEffect(() => { try { localStorage.setItem('nexora:build', JSON.stringify(ids)); } catch { /* ignore */ } }, [ids]);
  const sel = Object.fromEntries(PC_SLOTS.map((s) => [s.id, PC_PARTS[s.id].find((p) => p.id === ids[s.id])]));
  const chosen = PC_SLOTS.filter((s) => sel[s.id]);
  const total = chosen.reduce((sum, s) => sum + sel[s.id].price, 0);
  const { errors, warnings, watts } = checkBuild(sel);
  const missing = PC_SLOTS.filter((s) => s.required && !sel[s.id]);
  const ready = !missing.length && !errors.length;

  return (
    <div className="page">
      <header className="page__hero">
        <div>
          <SectionLabel>PC BUILDER</SectionLabel>
          <h1>Build it your way.</h1>
          <p>Pick your parts. We total the price and flag the common mismatches. Sample parts and prices.</p>
        </div>
      </header>
      <div className="builder">
        <ol className="builder__slots">
          {PC_SLOTS.map((s, i) => (
            <li key={s.id} className={sel[s.id] ? 'is-filled' : ''}>
              <fieldset>
                <legend><span>0{i + 1}</span> {s.label} {!s.required && <em>optional</em>}</legend>
                <div className="parts">
                  {PC_PARTS[s.id].map((p) => (
                    <label key={p.id} className={ids[s.id] === p.id ? 'is-on' : ''}>
                      <input type="radio" name={s.id} checked={ids[s.id] === p.id} onChange={() => setIds({ ...ids, [s.id]: p.id })} />
                      <span>{p.name}</span><b>{inr(p.price)}</b>
                    </label>
                  ))}
                </div>
                {sel[s.id] && <button type="button" className="text-link" onClick={() => { const next = { ...ids }; delete next[s.id]; setIds(next); }}>Clear {s.label.toLowerCase()}</button>}
              </fieldset>
            </li>
          ))}
        </ol>
        <aside className="builder__summary" aria-label="Build summary">
          <h2>Your build</h2>
          <ul>{chosen.map((s) => <li key={s.id}><span>{s.label}<small>{sel[s.id].name}</small></span><b>{inr(sel[s.id].price)}</b></li>)}</ul>
          {!chosen.length && <p className="muted">Choose a part to begin.</p>}
          <p className="builder__total"><span>Estimated total</span><strong data-testid="pc-total">{inr(total)}</strong></p>
          <p className="muted">Estimated draw: {watts} W</p>
          <div role="status" className="compat">
            {errors.map((e) => <p key={e} className="compat__error">{e}</p>)}
            {warnings.map((w) => <p key={w} className="compat__warn">{w}</p>)}
            {missing.length > 0 && <p className="muted">Still needed: {missing.map((s) => s.label.toLowerCase()).join(', ')}.</p>}
            {ready && <p className="compat__ok">No conflicts found by these basic checks.</p>}
          </div>
          <button type="button" className="btn btn--solid btn--block" disabled={!ready} onClick={() => { add('pc:' + PC_SLOTS.map((s) => ids[s.id] || '').join(',')); setDrawer(true); }}>Add build to cart</button>
          <button type="button" className="text-link" onClick={() => setIds({})}>Reset build</button>
          <p className="muted">Basic checks only: socket, memory type, case fit, graphics and power. Verify BIOS and clearances before buying.</p>
        </aside>
      </div>
    </div>
  );
}
