import { randomBytes } from 'node:crypto';
import { products, quoteOrder } from './catalog.js';
import { digest, newToken, sessionSeconds, ShopError } from './shop-store.js';

async function readBody(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new ShopError(415, 'Send a JSON request.');
  let text = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 8192) throw new ShopError(413, 'This request is too large.');
  }
  let value;
  try { value = JSON.parse(text); }
  catch { throw new ShopError(400, 'Invalid JSON format.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ShopError(400, 'Invalid request format.');
  return value;
}

export function createMockApi(store) {
  return async function mockApi(req, res, next) {
    const path = req.url.split('?')[0];
    if (!path.startsWith('/api/')) return next();
    const get = req.method === 'GET', post = req.method === 'POST';
    function send(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    }
    const cookies = req.headers.cookie?.split(';').map(s => s.trim()) || [];
    function token(name) {
      const value = cookies.find(c => c.startsWith(`${name}=`))?.slice(name.length + 1);
      return value && /^[a-f0-9]{64}$/.test(value) ? value : null;
    }
    function cookie(name, value, maxAge = sessionSeconds) {
      res.setHeader('Set-Cookie', `${name}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${req.socket.encrypted ? '; Secure' : ''}`);
    }
    try {
      if (get && path === '/api/products') return send(200, products);
      if (get && path === '/api/maxime-counter') return send(200, store.maximeCounter());
      const session = token('paynata_session'), guest = token('paynata_guest');
      const account = store.session(session);
      if (get && path === '/api/account') return send(200, store.profile(account));
      if (get && path.startsWith('/api/orders/')) return send(200, store.receipt(path.slice('/api/orders/'.length), account, guest));
      if (post && ['/api/account/register', '/api/account/login'].includes(path)) {
        const registering = path.endsWith('/register');
        const user = await store.authenticate(await readBody(req), registering);
        store.endSession(session);
        cookie('paynata_session', store.startSession(user.id));
        return send(registering ? 201 : 200, store.profile(user));
      }
      if (post && path === '/api/account/logout') {
        await readBody(req);
        store.endSession(session);
        cookie('paynata_session', '', 0);
        return send(200, { account: null });
      }
      if (post && path === '/api/orders') {
        const { items, paymentMethod } = await readBody(req);
        if (paymentMethod !== 'demo-visa') throw new ShopError(400, 'Choose a valid demo payment method.');
        let totals;
        try { totals = quoteOrder(items); }
        catch (error) { throw new ShopError(400, error.message); }
        const receipt = {
          number: `PAY-${randomBytes(8).toString('hex').toUpperCase()}`,
          date: new Date().toISOString(), paymentLabel: 'Demo Visa ending in 4242',
          items: items.map(({ id, quantity }) => {
            const { name, price } = products.find(p => p.id === id);
            return { id, name, price, quantity };
          }), ...totals
        };
        const guestToken = guest || newToken();
        store.saveReceipt(account ? `account:${account.id}` : `guest:${digest(guestToken)}`, receipt);
        if (!account && !guest) cookie('paynata_guest', guestToken);
        return send(201, receipt);
      }
      return send(404, { error: 'Shop endpoint not found.' });
    } catch (error) {
      if (!(error instanceof ShopError)) { next(error); return; }
      send(error.status, { error: error.message });
    }
  };
}
