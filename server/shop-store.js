import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
export const sessionSeconds = 7 * 24 * 60 * 60;
export const newToken = () => randomBytes(32).toString('hex');
export const digest = token => createHash('sha256').update(token).digest('hex');

export class ShopError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function openShopStore(filename) {
  if (!filename) {
    const dir = join(process.env.LOCALAPPDATA || process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'paynata-demo');
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    filename = join(dir, 'shop.sqlite');
  }
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, password_hash BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS receipts (
      number TEXT PRIMARY KEY, owner TEXT NOT NULL, details TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS receipts_by_owner ON receipts(owner);
    CREATE TABLE IF NOT EXISTS maxime_counter (
      id INTEGER PRIMARY KEY CHECK (id = 1), total INTEGER NOT NULL CHECK (total >= 0)
    );
    INSERT OR IGNORE INTO maxime_counter VALUES (1, 0);
    CREATE TRIGGER IF NOT EXISTS count_pinatas_for_maxime AFTER INSERT ON receipts
    BEGIN
      UPDATE maxime_counter SET total = total + (
        SELECT SUM(json_extract(value, '$.quantity')) FROM json_each(NEW.details, '$.items')
      ) WHERE id = 1;
    END;
  `);
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
  return {
    close: () => db.close(),
    maximeCounter: () => db.prepare('SELECT total FROM maxime_counter WHERE id = 1').get(),
    async authenticate(body, registering) {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = body.password;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== 'string' || password.length > 128) {
        throw new ShopError(400, 'Enter a valid email and password.');
      }
      if (registering) {
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        if (!name || name.length > 60 || password.length < 8) throw new ShopError(400, 'Enter a name and a password of at least 8 characters.');
        const salt = randomBytes(16).toString('hex');
        const hash = await deriveKey(password, salt, 64);
        const result = db.prepare('INSERT INTO accounts(email, name, salt, password_hash) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING').run(email, name, salt, hash);
        if (!result.changes) throw new ShopError(409, 'That email is already registered. Try signing in.');
        return { id: result.lastInsertRowid, email, name };
      }
      const account = db.prepare('SELECT * FROM accounts WHERE email = ?').get(email);
      const hash = await deriveKey(password, account?.salt ?? 'paynata-demo-unknown-account', 64);
      if (!account || !timingSafeEqual(hash, account.password_hash)) throw new ShopError(401, 'The email or password is incorrect.');
      return { id: account.id, email, name: account.name };
    },
    session(token) {
      return token && db.prepare(`SELECT a.id, a.email, a.name FROM accounts a JOIN sessions s ON s.account_id = a.id
        WHERE s.token_hash = ? AND s.expires > ?`).get(digest(token), Date.now());
    },
    startSession(id) {
      const token = newToken();
      db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), id, Date.now() + sessionSeconds * 1000);
      return token;
    },
    endSession(token) {
      if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(digest(token));
    },
    profile(account) {
      if (!account) return { account: null };
      const rows = db.prepare(`SELECT number, json_extract(details, '$.total') AS total, json_extract(details, '$.date') AS date
        FROM receipts WHERE owner = ? ORDER BY rowid DESC LIMIT 20`).all(`account:${account.id}`);
      return { account: { email: account.email, name: account.name, orders: rows } };
    },
    saveReceipt(owner, receipt) {
      db.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run(receipt.number, owner, JSON.stringify(receipt));
    },
    receipt(number, account, guest) {
      const row = db.prepare('SELECT details FROM receipts WHERE number = ? AND owner IN (?, ?)').get(
        number, account ? `account:${account.id}` : null, guest ? `guest:${digest(guest)}` : null);
      if (!row) throw new ShopError(404, 'This receipt is not available in this session.');
      return JSON.parse(row.details);
    }
  };
}
