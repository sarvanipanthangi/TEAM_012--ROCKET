import { useState } from 'react';
import { SectionLabel } from '../components/ui.jsx';
import { Link } from '../lib/router.jsx';
import { useStore } from '../store/store.jsx';

export default function Account() {
  const { profile, setProfile, orders, favs, count, reset, money, toast } = useStore();
  const [form, setForm] = useState({ name: profile.name || '', email: profile.email || '' });
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <div className="page">
      <header className="page__hero"><div><SectionLabel>ACCOUNT</SectionLabel><h1>{profile.name ? `Hello, ${profile.name}` : 'Your account'}</h1>
        <p>Demo profile stored only in this browser. There is no sign-in or password: real accounts need a back end.</p></div></header>
      <div className="two">
        <form className="form" onSubmit={(e) => { e.preventDefault(); setProfile({ name: form.name.trim(), email: form.email.trim() }); toast('Profile saved on this device'); }}>
          <h2>Profile</h2>
          <label>Name<input required autoComplete="name" {...field('name')} /></label>
          <label>Email<input required type="email" autoComplete="email" {...field('email')} /></label>
          <button type="submit" className="btn btn--solid">Save profile</button>
          {profile.name && <button type="button" className="text-link" onClick={() => { setProfile({}); setForm({ name: '', email: '' }); }}>Sign out of demo profile</button>}
        </form>
        <div>
          <h2>Activity</h2>
          <p><Link to="/favourites">{favs.length} favourites</Link> · {count} items in cart</p>
          <h2>Demo orders</h2>
          {!orders.length && <p className="muted">No demo orders yet.</p>}
          <ul className="orders">
            {orders.map((o) => (
              <li key={o.id}>
                <p><b>{o.id}</b><span>{new Date(o.date).toLocaleDateString('en-IN')}</span><strong>{money(o.total)}</strong></p>
                <small>{o.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}</small>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--line" onClick={() => { reset(); setForm({ name: '', email: '' }); }}>Clear all demo data</button>
        </div>
      </div>
    </div>
  );
}
