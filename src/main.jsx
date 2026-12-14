import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import { HeroArt, ProductArt } from './Art.jsx';
import { AccountPanel, ResourceStatus } from './AccountPanel.jsx';
import { ConfirmationPage, OrderTotals } from './ConfirmationPage.jsx';
import { PaymentForm } from './PaymentForm.jsx';
import { ProductPage } from './ProductPage.jsx';
import { MaximeCounter } from './MaximeCounter.jsx';
import { money, postShop, receiptUrl, useShopResource } from './shop-api.js';
import './styles.css';

const categories = ['All piñatas', 'Animals', 'Florals', 'Food & fun', 'Stars'];
const icons = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  person: <><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
  heart: <path d="M20.2 5.6c-2.6-2.6-6.1-1.5-8.2 1.1C9.9 4.1 6.4 3 3.8 5.6c-2.5 2.5-2 6.2.5 8.7L12 21l7.7-6.7c2.5-2.5 3-6.2.5-8.7Z"/>,
  plus: <path d="M12 5v14M5 12h14"/>, minus: <path d="M5 12h14"/>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m4 12 5 5L20 6"/>, menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  spark: <path d="M12 2c.8 6 3.8 9 10 10-6.2 1-9.2 4-10 10C11 16 8 13 2 12c6-1 9-4 10-10Z"/>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
  flower: <path d="M12 8c-6-10-13-1-6 3-10 3-2 13 3 6 1 11 13 6 9-2 10 1 8-11-1-8 2-8-7-8-5 1Z"/>,
  star: <path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5L6 21.5l1-7-5-5 7-1Z"/>,
  paw: <><path d="M6 17c0-2 2-3 3-5s5-2 6 0 4 3 4 5c0 4-4 2-6 2s-7 3-7-2Z"/><ellipse cx="5" cy="10" rx="1.5" ry="2"/><ellipse cx="10" cy="6" rx="1.5" ry="2"/><ellipse cx="15" cy="6" rx="1.5" ry="2"/><ellipse cx="20" cy="10" rx="1.5" ry="2"/></>,
  cherry: <><circle cx="7" cy="16" r="4"/><circle cx="17" cy="17" r="4"/><path d="M7 12q7-3 8-10 0 7 2 11m-2-11q6-2 7 3-5 2-7-3Z"/></>,
};
function Icon({ name, size = 20, filled = false }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}
function Brand() {
  return <span className="brand"><svg viewBox="0 0 39 41" aria-hidden="true"><path d="m5 17 5-4-2-8 3-1 5 7 1-9 4 1v10l-1 5 8 1 6-2 1 5-3 4-1 10-5 1-1-9-6-1-2 9-5-1 1-12-3-5-5 2-3-3Z" fill="#8c5ac9"/><path d="m13 24 19-1-1 5-17 1Z" fill="#ff977e"/><path d="m14 29 5-1-1 5-5 1Zm11-1 6-1v5l-6 1Z" fill="#f3c55d"/><path d="M33 20q5-2 4 6" fill="none" stroke="#65b8a5" strokeWidth="3"/><circle cx="12" cy="15" r="1.2" fill="#402451"/></svg>paynata<span className="brand-dot">.</span></span>;
}

function useStored(key, initial, valid) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      const value = JSON.parse(raw);
      if (valid(value)) return value;
      throw new Error('Unsupported saved data.');
    } catch (error) {
      console.warn(`Could not restore ${key}:`, error);
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch (error) { console.warn(`Could not save ${key}:`, error); }
  }, [key, state]);
  return [state, setState];
}

function ShopDialog({ title, drawer, onClose, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.classList.add('dialog-open');
    return () => { dialog.close(); document.body.classList.remove('dialog-open'); };
  }, []);
  return <dialog ref={ref} aria-labelledby="dialog-title" className={drawer ? 'drawer' : 'modal'} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) { const r = ref.current.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose(); } }}>
    <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="round" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button></div>
    {children}
  </dialog>;
}

function App() {
  const [products, setProducts] = useState([]);
  const [catalogState, setCatalogState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState(() => {
    const requested = new URLSearchParams(location.search).get('category');
    return categories.includes(requested) ? requested : categories[0];
  });
  const [mode, setMode] = useState(() => new URLSearchParams(location.search).get('view') === 'saved' ? 'saved' : 'all');
  const [panel, setPanel] = useState(() => ['account', 'bag'].includes(new URLSearchParams(location.search).get('panel')) ? new URLSearchParams(location.search).get('panel') : null);
  const previousPanel = useRef(null);
  const panelOpener = useRef(null);
  const accountButton = useRef(null);
  const bagButton = useRef(null);
  const menuButton = useRef(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [bag, setBag] = useStored('pinaya.bag.v1', {}, v => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(q => Number.isInteger(q) && q >= 1 && q <= 20));
  const [saved, setSaved] = useStored('pinaya.saved.v1', [], v => Array.isArray(v) && v.every(x => typeof x === 'string'));
  const [toast, setToast] = useState('');
  const timer = useRef(null);
  const profile = useShopResource('/api/account');
  const [fromCheckout, setFromCheckout] = useState(false);
  const [paidNumber, setPaidNumber] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');
  useLayoutEffect(() => {
    const previous = previousPanel.current;
    if (previous && !panel) {
      const opener = panelOpener.current;
      if (opener?.isConnected) opener.focus();
      if (!opener?.isConnected || document.activeElement !== opener) {
        const fallback = previous === 'account' ? accountButton.current : previous === 'story' ? menuButton.current : bagButton.current;
        fallback?.focus();
        if (document.activeElement !== fallback) accountButton.current?.focus();
      }
      panelOpener.current = null;
    } else if (previous === 'checkout' && panel === 'bag') {
      document.querySelector('dialog [data-checkout-button]')?.focus();
    }
    previousPanel.current = panel;
  }, [panel]);
  useEffect(() => {
    const controller = new AbortController();
    setCatalogState('loading');
    fetch('/api/products', { signal: controller.signal }).then(r => {
      if (!r.ok) throw new Error('Could not load the shop.');
      return r.json();
    }).then(data => { setProducts(data); setCatalogState('ready'); }).catch(error => {
      if (error.name !== 'AbortError') setCatalogState('error');
    });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (paidNumber) window.location.assign(receiptUrl(paidNumber));
  }, [paidNumber]);
  const lines = products.filter(p => bag[p.id]);
  const count = lines.reduce((n, p) => n + bag[p.id], 0);
  const subtotal = lines.reduce((n, p) => n + p.price * bag[p.id], 0);
  const shipping = subtotal >= 6000 ? 0 : 500;
  const details = products.find(p => p.id === panel);
  const visible = products.filter(p => (mode !== 'best' || p.best) && (mode !== 'saved' || saved.includes(p.id)) && (category === categories[0] || p.category === category));
  const notify = message => { clearTimeout(timer.current); setToast(message); timer.current = setTimeout(() => setToast(''), 2600); };
  function syncPanelUrl(name) {
    const url = new URL(window.location.href);
    if (name === 'account' || name === 'bag') url.searchParams.set('panel', name);
    else url.searchParams.delete('panel');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }
  function browse(nextMode = 'all') {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = 'shop';
    window.history.replaceState(null, '', `${url.pathname}${url.hash}`);
    if (panel) panelOpener.current = document.getElementById('shop-title');
    setMode(nextMode); setCategory(categories[0]); setPanel(null); setMobileNav(false);
    document.getElementById('shop').scrollIntoView({ block: 'start' });
  }
  function add(p) {
    if ((bag[p.id] || 0) >= 20) { notify('You can add up to 20 of each piñata.'); return; }
    setBag(prev => ({ ...prev, [p.id]: (prev[p.id] || 0) + 1 }));
    notify(`${p.name} added to your bag`);
  }
  function changeQuantity(id, delta) {
    setBag(prev => {
      const next = { ...prev, [id]: Math.min(20, prev[id] + delta) };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }
  function toggleSaved(p) {
    setSaved(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id]);
  }
  function openPanel(name, event) {
    if (!panel) panelOpener.current = event?.currentTarget || document.activeElement;
    if (name === 'account' || name === 'checkout') profile.reload();
    syncPanelUrl(name);
    setFromCheckout(name === 'account' && panel === 'checkout');
    setMobileNav(false); setOrderError(''); setPanel(name);
  }
  function closePanel() {
    if (ordering) return;
    if (panel === 'account' && fromCheckout) openPanel('checkout');
    else setPanel(null);
  }
  async function checkout(paymentMethod) {
    if (ordering) return;
    setOrdering(true); setOrderError('');
    try {
      const confirmation = await postShop('/api/orders', { items: lines.map(p => ({ id: p.id, quantity: bag[p.id] })), paymentMethod });
      setBag({}); setPanel(null); setPaidNumber(confirmation.number);
    } catch (error) { setOrderError(`${error.message} Your bag is unchanged. Please try again.`); }
    finally { setOrdering(false); }
  }
  const nav = <>
    <button className={mode === 'all' ? 'current' : ''} onClick={() => browse()}>Shop all</button>
    <button className={mode === 'best' ? 'current' : ''} onClick={() => browse('best')}>Best sellers</button>
    <button onClick={event => openPanel('story', event)}>Our story</button>
  </>;
  const account = profile.data?.account;
  const productMatch = /^\/products\/([^/]+)\/?$/.exec(window.location.pathname);
  const pageProduct = productMatch && products.find(p => p.id === productMatch[1]);
  if (productMatch) return catalogState !== 'ready'
    ? <main className="wrap"><p role={catalogState === 'error' ? 'alert' : 'status'}>{catalogState === 'error' ? 'The piñata catalog could not be loaded.' : 'Unpacking the party…'}</p></main>
    : pageProduct ? <ProductPage product={pageProduct} products={products} brand={<Brand/>}
      quantityInBag={count} saved={saved} onSave={toggleSaved} onAdd={(product, quantity) => {
        if ((bag[product.id] || 0) + quantity > 20) return false;
        setBag(prev => ({ ...prev, [product.id]: (prev[product.id] || 0) + quantity }));
        return true;
      }}/>
      : <main className="wrap not-found"><h1>That piñata has flown away.</h1><a className="primary" href="/#shop">Browse all piñatas</a></main>;
  return <>
    <a className="skip" href="#shop">Skip to shop</a>
    <div className="announcement"><Icon name="spark" size={13} filled/> Free shipping on orders $60+ <Icon name="spark" size={13} filled/></div>
    <header className="site-header wrap">
      <a href="#top" aria-label="Paynata home" onClick={() => { setMode('all'); setCategory(categories[0]); setMobileNav(false); window.scrollTo({ top: 0 }); }}><Brand/></a>
      <nav className="desktop-nav" aria-label="Main navigation">{nav}</nav>
      <div className="header-actions">
        <button ref={accountButton} className="account-button" aria-label="My account" onClick={event => openPanel('account', event)}><Icon name="person" size={17}/><span>{account ? 'My account' : 'Account'}</span></button>
        <button className={`saved-button round ${mode === 'saved' ? 'selected' : ''}`} aria-label={`View saved piñatas (${saved.length})`} onClick={() => browse('saved')}><Icon name="heart"/>{saved.length > 0 && <i/>}</button>
        <button ref={bagButton} className="bag-button" onClick={event => openPanel('bag', event)}><Icon name="bag" size={18}/> Bag <span>{count}</span></button>
        <button ref={menuButton} className="menu-button round" aria-expanded={mobileNav} aria-label="Toggle navigation" onClick={() => setMobileNav(!mobileNav)}><Icon name={mobileNav ? 'close' : 'menu'}/></button>
      </div>
      {mobileNav && <nav className="mobile-nav" aria-label="Mobile navigation">{nav}</nav>}
    </header>
    <main className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-tag"><Icon name="spark" size={14} filled/> HANDCRAFTED PARTY GOODS</div>
          <h1 id="hero-title">Good times<br/>hang <span>here.<svg viewBox="0 0 180 16" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12Q65 -1 174 6M25 14Q102 4 153 10" fill="none" stroke="#f7a589" strokeWidth="5" strokeLinecap="round"/></svg></span></h1>
          <p>Handmade piñatas for birthdays, big wins,<br className="wide-break"/> and just-because celebrations.</p>
          <button className="primary" onClick={() => browse()}>Shop piñatas <Icon name="arrow" size={19}/></button>
        </div>
        <HeroArt/>
      </section>
      <section id="shop" className="shop" aria-labelledby="shop-title">
        <div className="eyebrow"><span/> THE PARTY SHOP</div>
        <div className="shop-heading"><h2 id="shop-title" tabIndex="-1">{mode === 'saved' ? 'Your favorites' : mode === 'best' ? 'The best sellers' : 'The piñata lineup'}<span className="heading-rays" aria-hidden="true"><i/><i/><i/></span></h2>
          <span className="count" aria-live="polite">{catalogState === 'ready' ? `${visible.length} ${visible.length === 1 ? 'piñata' : 'piñatas'}` : ''}</span>
        </div>
        <div className="filters" aria-label="Filter by category">{categories.map((c, i) => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}><Icon name={['grid','paw','flower','cherry','star'][i]} size={15}/>{c}</button>)}</div>
        {catalogState === 'loading' ? <p role="status">Unpacking the party…</p> : catalogState === 'error' ? <div role="alert">The shop couldn’t load. <button className="text-link" onClick={() => setAttempt(attempt + 1)}>Try again</button></div> :
          !visible.length ? <div className="empty"><Icon name={mode === 'saved' ? 'heart' : 'spark'} size={32}/><h3>{mode === 'saved' && !saved.length ? 'Save a little joy' : 'No piñatas here just yet'}</h3><p>{mode === 'saved' && !saved.length ? 'Tap a heart on a piñata to keep it here.' : 'Try another category to find your party favorite.'}</p><button className="secondary" onClick={() => browse()}>Browse all piñatas</button></div> :
          <div className="product-grid">{visible.map(p => <article className="product" key={p.id}>
            <div className="product-frame" style={{ backgroundColor: p.color }}>
              <a className="art-button" aria-label={`View ${p.name} details`} href={`/products/${p.id}`}><ProductArt id={p.id}/></a>
              {p.badge && <span className={`badge ${p.badge === 'New' ? 'new' : ''}`}><Icon name="spark" size={11} filled/>{p.badge}</span>}
              <button className="favorite round" aria-label={`${saved.includes(p.id) ? 'Unsave' : 'Save'} ${p.name}`} aria-pressed={saved.includes(p.id)} onClick={() => toggleSaved(p)}><Icon name="heart" size={17} filled={saved.includes(p.id)}/></button>
            </div>
            <div className="product-info"><div><span className="product-category">{p.category}</span><h3><a href={`/products/${p.id}`}>{p.name}</a></h3><span className="price">{money(p.price)}</span></div><button className="quick-add round" aria-label={`Add ${p.name} to bag`} onClick={() => add(p)}><Icon name="plus" size={19}/></button></div>
          </article>)}</div>}
      </section>
    </main>
    <footer className="wrap"><Brand/><span>Handmade for happy hangs.</span><button className="text-link" onClick={event => openPanel('story', event)}>Our story</button></footer>
    <div role="status" className={`toast ${toast ? 'show' : ''}`}>{toast && <><Icon name="check" size={16}/>{toast}</>}</div>
    {panel && <ShopDialog key={panel} drawer={panel === 'bag' || panel === 'checkout'} onClose={closePanel} title={details?.name || ({ story: 'Our little party studio', bag: 'Your bag', checkout: 'Checkout', account: 'My account' })[panel]}>
      {panel === 'account' && <AccountPanel profile={profile} fromCheckout={fromCheckout} onReturn={() => openPanel('checkout')} onAuthenticated={updated => {
        profile.replace(updated);
        if (fromCheckout) { setFromCheckout(false); syncPanelUrl('checkout'); setPanel('checkout'); }
      }}/>}
      {details && <><div className="detail-art" style={{ backgroundColor: details.color }}><ProductArt id={details.id}/></div><div className="detail-line"><span className="eyebrow">{details.category} · {details.size}</span><strong>{money(details.price)}</strong></div><p>{details.description}</p><p className="muted">Arrives unfilled, ready for your favorite treats.</p>
        <button className="primary block" onClick={() => { add(details); openPanel('bag'); }}>Add to bag <Icon name="bag" size={18}/></button></>}
      {panel === 'story' && <><div className="story-art"><ProductArt id="fiesta"/></div><div className="eyebrow">MADE FOR HAPPY HANGS</div><p>Paynata is a little party studio with a big soft spot for paper, color, and celebrations that feel like you.</p><p>Our collection starts with a simple shape, then comes to life one layer of tissue fringe at a time. Fill yours with treats, or keep it hanging long after the party.</p><button className="primary" onClick={() => browse()}>Explore the shop <Icon name="arrow"/></button></>}
      {(panel === 'bag' || panel === 'checkout') && (catalogState !== 'ready' ? <p role="status">{catalogState === 'error' ? 'Your bag cannot load until the shop reconnects.' : 'Loading your bag…'}</p> : count === 0 ? <div className="empty"><Icon name="bag" size={38}/><h3>Room for a little fun</h3><p>Your bag is empty.</p><button className="primary" onClick={() => browse()}>Shop piñatas <Icon name="arrow"/></button></div> : <>
        {panel === 'checkout' && <div className="checkout-member">{!profile.data ? <ResourceStatus resource={profile} label="Checking your account…"/> : account ?
          <><span className="eyebrow">PARTY CLUB MEMBER</span><strong>{account.name}</strong><small>This receipt will be saved to your account.</small></> :
          <><span className="eyebrow">GUEST CHECKOUT</span><span><button className="text-link" onClick={() => openPanel('account')}>Sign in or create an account</button> to keep your receipts, or continue below.</span></>}</div>}
        <div className="bag-lines">{lines.map(p => <div className="bag-line" key={p.id}><div className="mini-art" style={{ backgroundColor: p.color }}><ProductArt id={p.id}/></div><div className="line-content"><h3>{p.name}</h3>{panel === 'bag' ? <div className="quantity"><button aria-label={`Decrease ${p.name} quantity`} onClick={() => changeQuantity(p.id, -1)}><Icon name="minus" size={13}/></button><span>{bag[p.id]}</span><button aria-label={`Increase ${p.name} quantity`} disabled={bag[p.id] >= 20} onClick={() => changeQuantity(p.id, 1)}><Icon name="plus" size={13}/></button></div> : <small>Qty: {bag[p.id]}</small>}</div><b>{money(p.price * bag[p.id])}</b></div>)}</div>
        <OrderTotals subtotal={subtotal} shipping={shipping} total={subtotal + shipping}/>
        {panel === 'bag' ? <button className="primary block" data-checkout-button onClick={() => openPanel('checkout')}>Checkout<Icon name="arrow"/></button> :
          profile.data && <PaymentForm name={account?.name} total={subtotal + shipping} busy={ordering} onPay={checkout} error={orderError}/>}
        {panel === 'checkout' && <button className="text-link back" disabled={ordering} onClick={() => openPanel('bag')}>Back to bag</button>}
      </>)}
    </ShopDialog>}
  </>;
}

const receiptRoute = /^\/payment-confirmation\/([^/]+)\/?$/.exec(window.location.pathname);
createRoot(document.getElementById('root')).render(<>{receiptRoute
  ? <ConfirmationPage number={receiptRoute[1]} brand={<Brand/>}/>
  : <App/>}<MaximeCounter/></>);
