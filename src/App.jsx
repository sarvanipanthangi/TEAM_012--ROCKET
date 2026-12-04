import { Component, useEffect, useRef } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Cursor from './components/Cursor.jsx';
import { CartDrawer, QuickView, Toasts } from './components/overlays.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import PCBuilder from './pages/PCBuilder.jsx';
import Favourites from './pages/Favourites.jsx';
import Account from './pages/Account.jsx';
import Checkout from './pages/Checkout.jsx';
import Info from './pages/Info.jsx';
import NotFound from './pages/NotFound.jsx';
import { useRoute } from './lib/router.jsx';
import { StoreProvider, useStore } from './store/store.jsx';

const ROUTES = {
  '': [() => <Home />, 'The next era of tech'],
  shop: [() => <Shop />, 'Shop'],
  new: [() => <Shop mode="new" />, 'New In'],
  offers: [() => <Shop mode="offers" />, 'Offers'],
  product: [() => <Product />, 'Product'],
  'pc-builder': [() => <PCBuilder />, 'PC Builder'],
  favourites: [() => <Favourites />, 'Favourites'],
  account: [() => <Account />, 'Account'],
  checkout: [() => <Checkout />, 'Demo checkout'],
  info: [() => <Info />, 'Help'],
};

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div className="page"><div className="empty"><h1>Something went wrong</h1><button type="button" className="btn btn--solid" onClick={() => window.location.reload()}>Reload</button></div></div>
      : this.props.children;
  }
}

function Shell() {
  const { path, parts } = useRoute();
  const { setQuick, setDrawer } = useStore();
  const first = useRef(true);
  const [render, title] = ROUTES[parts[0] || ''] || [() => <NotFound />, 'Not found'];

  useEffect(() => {
    document.title = `NEXORA — ${title}`;
    setQuick(null); setDrawer(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div id="shell">
        <button type="button" className="skip" onClick={() => document.getElementById('main').focus()}>Skip to content</button>
        <Navbar />
        <main id="main" tabIndex={-1} key={path} className="route">
          <Boundary>{render()}</Boundary>
        </main>
        <Footer />
      </div>
      <CartDrawer />
      <QuickView />
      <Toasts />
      <Cursor />
    </>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
