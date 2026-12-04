import { useEffect } from 'react';
import Hero from '../sections/Hero.jsx';
import DoubleMarquee from '../sections/Marquee.jsx';
import Why from '../sections/Why.jsx';
import Departments from '../sections/Departments.jsx';
import Edit from '../sections/Edit.jsx';
import Spotlight from '../sections/Spotlight.jsx';
import Launch from '../sections/Launch.jsx';
import Trust from '../sections/Trust.jsx';
import Partners from '../sections/Partners.jsx';
import Reviews from '../sections/Reviews.jsx';
import Drop from '../sections/Drop.jsx';
import { useRoute } from '../lib/router.jsx';
import { useReducedMotion } from '../lib/hooks.js';

export default function Home() {
  const { query } = useRoute();
  const still = useReducedMotion();
  const target = query.get('to');
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  };
  useEffect(() => {
    const same = (e) => { const id = new URLSearchParams(e.detail.split('?')[1]).get('to'); if (id) scrollTo(id); };
    window.addEventListener('nx:samepage', same);
    const t = target ? setTimeout(() => scrollTo(target), 80) : 0;
    return () => { clearTimeout(t); window.removeEventListener('nx:samepage', same); };
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <Hero onExplore={() => scrollTo('departments')} />
      <DoubleMarquee />
      <Why />
      <Departments />
      <Edit />
      <Spotlight />
      <Launch />
      <Trust />
      <Partners />
      <Reviews />
      <Drop />
    </>
  );
}
