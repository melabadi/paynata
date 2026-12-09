import { useEffect, useState } from 'react';

export const money = cents => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2
}).format(cents / 100);
export const receiptUrl = number => `/payment-confirmation/${encodeURIComponent(number)}`;
export const orderDate = value => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export async function shopRequest(path, options) {
  const response = await fetch(path, options);
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw new Error('The shop is unavailable. Please try again.');
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The shop could not complete your request.');
  return data;
}

export function postShop(path, body) {
  return shopRequest(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

export function useShopResource(path, refreshInterval = 0) {
  const [state, setState] = useState({ loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!refreshInterval) return;
    const refresh = () => setVersion(v => v + 1);
    const timer = setInterval(refresh, refreshInterval);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [refreshInterval]);
  useEffect(() => {
    const controller = new AbortController();
    shopRequest(path, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setState({ data }); })
      .catch(error => { if (!controller.signal.aborted) setState({ error: error.message }); });
    return () => controller.abort();
  }, [path, version]);
  return {
    ...state, replace: data => setState({ data }),
    reload: () => { setState({ loading: true }); setVersion(v => v + 1); }
  };
}
