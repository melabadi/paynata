import { useState } from 'react';
import { money, orderDate, postShop, receiptUrl } from './shop-api.js';

export function ResourceStatus({ resource, label }) {
  return resource.error
    ? <p role="alert" className="error">{resource.error} <button className="text-link" onClick={resource.reload}>Try again</button></p>
    : <p role="status" className="muted">{label}</p>;
}

export function AccountPanel({ profile, onAuthenticated, fromCheckout, onReturn }) {
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const user = profile.data?.account;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setError('');
    try {
      const updated = await postShop(`/api/account/${registering ? 'register' : 'login'}`, fields);
      onAuthenticated(updated);
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  async function signOut() {
    setBusy(true); setError('');
    try { profile.replace(await postShop('/api/account/logout', {})); setRegistering(false); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  if (!profile.data) return <ResourceStatus resource={profile} label="Opening your account…"/>;
  return user ? <section className="account-content">
    <div className="member-card"><span className="eyebrow">PARTY CLUB MEMBER</span><h3>Hi, {user.name}!</h3><p>{user.email}</p></div>
    <h3>Recent orders</h3>
    {user.orders.length ? <ul className="account-orders">{user.orders.map(order => <li key={order.number}><a href={receiptUrl(order.number)}><span><strong>{order.number}</strong><small>{orderDate(order.date)} · View receipt</small></span><b>{money(order.total)}</b></a></li>)}</ul>
      : <p className="muted">Your first signed-in purchase will appear here.</p>}
    {error && <p role="alert" className="error">{error}</p>}
    <button className="secondary" disabled={busy} onClick={signOut}>Sign out</button>
  </section> : <>
    <div className="member-card"><span className="eyebrow">THE PAYNATA PARTY CLUB</span><h3>{registering ? 'Join the party.' : 'Welcome back.'}</h3><p>Keep your demo receipts in one place.</p></div>
    <form className="shop-form" onSubmit={submit} key={registering ? 'register' : 'login'}>
      {registering && <label>Display name<input name="name" required maxLength="60" autoComplete="nickname"/></label>}
      <label>Email<input name="email" type="email" required maxLength="254" autoComplete="username"/></label>
      <label>Password<input name="password" type="password" required minLength={registering ? 8 : 1} maxLength="128" autoComplete={registering ? 'new-password' : 'current-password'}/></label>
      {registering && <small>Use a demo email and a new password of at least 8 characters.</small>}
      {error && <p role="alert" className="error">{error}</p>}
      <button className="primary block" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
    </form>
    <button className="text-link back" disabled={busy} onClick={() => { setRegistering(!registering); setError(''); }}>{registering ? 'Already a member? Sign in' : 'New here? Create an account'}</button>
    {fromCheckout && <button className="text-link back" disabled={busy} onClick={onReturn}>Continue as guest</button>}
  </>;
}
