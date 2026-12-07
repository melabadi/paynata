import { randomUUID } from 'node:crypto';
import { products, quoteOrder } from './catalog.js';

export function mockApi(req, res, next) {
  const path = req.url.split('?')[0];
  if (!path.startsWith('/api/')) return next();
  function send(status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  }
  if (path === '/api/products' && req.method === 'GET') return send(200, products);
  if (path !== '/api/orders' || req.method !== 'POST') return send(404, { error: 'Shop endpoint not found.' });
  let body = '';
  req.setEncoding('utf8');
  req.on('data', chunk => {
    if (res.writableEnded) return;
    body += chunk;
    if (body.length > 8192) send(413, { error: 'This order is too large.' });
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    try {
      const totals = quoteOrder(JSON.parse(body)?.items);
      send(201, { number: `PAY-${randomUUID().slice(0, 8).toUpperCase()}`, ...totals });
    } catch (error) {
      send(400, { error: error instanceof SyntaxError ? 'Invalid order format.' : error.message });
    }
  });
}
