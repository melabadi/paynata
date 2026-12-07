import { useEffect } from 'react';
import { ProductArt } from './Art.jsx';
import { ResourceStatus } from './AccountPanel.jsx';
import { money, orderDate, useShopResource } from './shop-api.js';

export function OrderTotals({ subtotal, shipping, total }) {
  return <div className="totals">
    <div><span>Subtotal</span>{money(subtotal)}</div>
    <div><span>Shipping</span>{shipping ? money(shipping) : 'Free'}</div>
    <div className="total"><strong>Total</strong><strong>{money(total)}</strong></div>
  </div>;
}

export function ConfirmationPage({ number, brand }) {
  const resource = useShopResource(`/api/orders/${encodeURIComponent(number)}`);
  const receipt = resource.data;
  useEffect(() => { document.title = 'Payment receipt | Paynata'; }, []);
  return <>
    <div className="announcement">Paynata party shop · Demo checkout</div>
    <header className="site-header wrap"><a href="/" aria-label="Paynata home">{brand}</a><a className="text-link" href="/#shop">Back to shop</a></header>
    <main className="receipt-page">
      {!receipt ? <section className="receipt-card"><h1>{resource.error ? 'Receipt unavailable' : 'Opening your receipt…'}</h1><ResourceStatus resource={resource} label="Looking up your demo payment…"/><a href="/" className="secondary">Return to Paynata</a></section> :
        <article className="receipt-card">
          <header className="receipt-banner"><div className="success-icon" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
            <span className="eyebrow">PAYNATA PAYMENT RECEIPT</span><h1>Payment confirmed!</h1><p>Your piñata has a spot on the guest list.</p></header>
          <div className="receipt-body"><dl className="receipt-meta"><div><dt>Order number</dt><dd>{receipt.number}</dd></div><div><dt>Date</dt><dd>{orderDate(receipt.date)}</dd></div></dl>
            <h2>Order summary</h2>
            {receipt.items.map(item => <div key={item.id} className="bag-line"><div className="mini-art"><ProductArt id={item.id}/></div><div className="line-content"><h3>{item.name}</h3><small>Qty: {item.quantity}</small></div><b>{money(item.quantity * item.price)}</b></div>)}
            <OrderTotals {...receipt}/>
            <p className="payment-label">{receipt.paymentLabel}</p><p className="muted">This was a demo payment. Nothing was charged or shipped.</p>
            <a className="primary" href="/#shop">Continue shopping</a>
          </div>
        </article>}
    </main>
  </>;
}
