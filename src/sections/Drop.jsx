import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { SectionLabel, Reveal, Magnetic } from '../components/ui.jsx';
import { Link } from '../lib/router.jsx';
import { subscribe } from '../lib/newsletter.js';

export default function Drop() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle', message: '' });
  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'busy', message: '' });
    const res = await subscribe(email);
    setState({ status: res.ok ? 'done' : 'error', message: res.message });
    if (res.ok) setEmail('');
  };
  return (
    <section className="drop" aria-labelledby="drop-h">
      <SectionLabel>08 / THE DROP</SectionLabel>
      <Reveal as="h2" id="drop-h" className="drop__title">One email a week. <br /><em>Only when it’s worth it.</em></Reveal>
      <p className="drop__sub">New launches, exclusive drops and genuinely good deals. No noise.</p>
      <form onSubmit={submit} noValidate>
        <label htmlFor="drop-email" className="sr-only">Email address</label>
        <input id="drop-email" type="email" value={email} autoComplete="email" placeholder="you@example.com" aria-invalid={state.status === 'error'} aria-describedby="drop-msg"
          onChange={(e) => { setEmail(e.target.value); if (state.status !== 'idle') setState({ status: 'idle', message: '' }); }} />
        <Magnetic><button type="submit" className="btn btn--solid" disabled={state.status === 'busy'}>Subscribe <Icon name="right" size={18} /></button></Magnetic>
      </form>
      <p id="drop-msg" role="status" className={state.status === 'error' ? 'form-error' : 'form-ok'}>{state.message}</p>
      <p className="drop__privacy">Demonstration mode: your address is not sent or stored anywhere. See the <Link to="/info/privacy">privacy policy</Link>.</p>
    </section>
  );
}
