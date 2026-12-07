import { useState } from 'react';
import { money } from './shop-api.js';

const demoNumber = '4242 4242 4242 4242';
const empty = { holder: '', number: '', expiry: '', cvc: '' };

function validate(fields) {
  if (!fields.holder.trim()) return ['holder', 'Enter a demo cardholder name.'];
  if (fields.number.replace(/[\s-]/g, '') !== demoNumber.replaceAll(' ', '')) return ['number', 'Only the displayed demo card is accepted. Do not use a real card.'];
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(fields.expiry);
  if (!match || new Date(2000 + Number(match[2]), Number(match[1]), 1) <= new Date()) return ['expiry', 'Enter an unexpired month in MM/YY format.'];
  if (fields.cvc !== '123') return ['cvc', 'Use 123 as the demo security code.'];
  return null;
}

export function PaymentForm({ total, name, busy, onPay, error: orderError }) {
  const [fields, setFields] = useState(empty);
  const [invalid, setInvalid] = useState(null);
  function input(key) {
    return {
      name: key, value: fields[key], required: true, autoComplete: 'off', disabled: busy,
      'aria-invalid': invalid?.[0] === key || undefined,
      'aria-describedby': invalid?.[0] === key ? 'payment-error' : undefined,
      onChange: e => { setFields({ ...fields, [key]: e.target.value }); setInvalid(null); }
    };
  }
  function fillDemo() {
    const year = (new Date().getFullYear() + 2).toString().slice(-2);
    setFields({ holder: name || 'Party Guest', number: demoNumber, expiry: `12/${year}`, cvc: '123' });
    setInvalid(null);
  }
  function submit(event) {
    event.preventDefault();
    const issue = validate(fields);
    setInvalid(issue);
    if (issue) { event.currentTarget.elements.namedItem(issue[0]).focus(); return; }
    onPay('demo-visa');
  }
  return <form className="shop-form payment-form" onSubmit={submit} noValidate autoComplete="off">
    <h3>Payment details</h3>
    <div className="demo-card-tip"><div><b>Test cards only</b><small>Use {demoNumber}, a future expiry, and CVC 123. Never enter real card details.</small></div><button type="button" className="text-link" disabled={busy} onClick={fillDemo}>Fill test card</button></div>
    <label>Name on card<input {...input('holder')} maxLength="60" placeholder="Party Guest"/></label>
    <label>Card number<input {...input('number')} inputMode="numeric" maxLength="19" placeholder={demoNumber}/></label>
    <div className="form-row"><label>Expiry date<input {...input('expiry')} maxLength="5" placeholder="MM/YY"/></label><label>Security code<input {...input('cvc')} type="password" inputMode="numeric" maxLength="3" placeholder="CVC"/></label></div>
    {invalid && <p id="payment-error" role="alert" className="error">{invalid[1]}</p>}
    {orderError && <p role="alert" className="error">{orderError}</p>}
    <button className="primary block" disabled={busy}>{busy ? 'Confirming payment…' : `Pay ${money(total)} · demo`}</button>
    <small className="center">Simulated payment only. No charge or shipment.</small>
  </form>;
}
