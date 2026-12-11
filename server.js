// CareBridge test server: public site, admin panel and JSON API in one process.
// Storage is a JSON file. On hosts with ephemeral disks, data resets on redeploy.
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = process.env.DATA_FILE || path.join(ROOT, 'data', 'store.json');
const SEED_FILE = path.join(ROOT, 'data', 'seed.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const PORT = Number(process.env.PORT) || 3000;
const SESSION_MS = 12 * 60 * 60 * 1000;
const STATUSES = ['New', 'Contacted', 'Planning', 'Awaiting customer approval', 'Awaiting supplier confirmation', 'Confirmed', 'In progress', 'Completed', 'On hold', 'Cancelled', 'Closed'];
const LIST_KEYS = ['CITIES', 'HOSPITALS', 'DOCTORS', 'IVF', 'STAYS', 'CARE', 'VEHICLES', 'CHECKUPS', 'SIGHTSEEING', 'FAQ'];
const OBJECT_KEYS = ['PRICES', 'VISA'];

if (ADMIN_PASSWORD === 'admin123') console.warn('[warn] ADMIN_PASSWORD is not set. Set it in the environment before sharing the link.');

let store = null; // { config, content, requests }
const sessions = new Map(); // token -> expiresAt
const loginAttempts = new Map(); // ip -> { count, resetAt }

async function load() {
  try {
    store = JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch {
    store = JSON.parse(await fs.readFile(SEED_FILE, 'utf8'));
    store.requests = [];
    await save();
  }
  store.requests ??= [];
}

async function save() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(store, null, 2));
  await fs.rename(tmp, DATA_FILE);
}

const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const newId = (prefix) => `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
const isPhone = (s) => /^\+?[0-9 ()-]{8,20}$/.test(s);

function requireAdmin(req, res, next) {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const exp = sessions.get(token);
  if (!exp || exp < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Login required' });
  }
  next();
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Public: generated config and content, used by the public site as before.
app.get('/js/config.js', (req, res) => {
  res.type('application/javascript').send(`window.SITE_CONFIG = ${JSON.stringify(store.config)};`);
});
app.get('/js/data.js', (req, res) => {
  res.type('application/javascript').send(`window.SITE_DATA = ${JSON.stringify(store.content)};`);
});

// Public: request submission and tracking.
app.post('/api/requests', async (req, res) => {
  const b = req.body || {};
  const name = clip(b.name, 80);
  const phone = clip(b.phone, 20);
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!isPhone(phone)) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (b.consent !== true) return res.status(400).json({ error: 'Please accept the consent box.' });
  const item = {
    id: newId('CB'),
    type: clip(b.type, 30) || 'general',
    serviceName: clip(b.serviceName, 160),
    name, phone,
    city: clip(b.city, 30),
    date: clip(b.date, 20),
    guests: clip(b.guests, 4),
    slot: clip(b.slot, 10),
    plan: clip(b.plan, 30),
    notes: clip(b.notes, 500),
    status: 'New',
    history: [],
    created: new Date().toISOString(),
  };
  store.requests.push(item);
  await save();
  res.status(201).json({ id: item.id, status: item.status });
});

app.post('/api/track', (req, res) => {
  const id = clip(req.body?.id, 20).toUpperCase();
  const phone = clip(req.body?.phone, 20).replace(/\s/g, '');
  const r = store.requests.find((x) => x.id === id && x.phone.replace(/\s/g, '') === phone);
  if (!r) return res.status(404).json({ error: 'No case found for this ID and phone.' });
  res.json({ id: r.id, serviceName: r.serviceName, status: r.status, created: r.created });
});

// Admin login with a simple per-IP attempt limit.
app.post('/api/admin/login', (req, res) => {
  const ip = req.ip;
  const now = Date.now();
  const a = loginAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (a.resetAt < now) { a.count = 0; a.resetAt = now + 15 * 60 * 1000; }
  if (a.count >= 10) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
  const given = Buffer.from(String(req.body?.password || ''));
  const want = Buffer.from(ADMIN_PASSWORD);
  const ok = given.length === want.length && crypto.timingSafeEqual(given, want);
  if (!ok) {
    a.count += 1;
    loginAttempts.set(ip, a);
    return res.status(401).json({ error: 'Wrong password.' });
  }
  loginAttempts.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_MS);
  res.json({ token });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  sessions.delete((req.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  res.json({ ok: true });
});

app.get('/api/admin/store', requireAdmin, (req, res) => {
  res.json({ config: store.config, content: store.content, requests: store.requests, statuses: STATUSES });
});

app.put('/api/admin/content/:key', requireAdmin, async (req, res) => {
  const key = req.params.key;
  const value = req.body;
  if (LIST_KEYS.includes(key)) {
    if (!Array.isArray(value) || value.length > 500) return res.status(400).json({ error: 'Expected a list.' });
  } else if (OBJECT_KEYS.includes(key)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return res.status(400).json({ error: 'Expected an object.' });
  } else {
    return res.status(404).json({ error: 'Unknown section.' });
  }
  store.content[key] = value;
  await save();
  res.json({ ok: true });
});

app.put('/api/admin/config', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const c = store.config;
  if (b.brand) {
    c.brand.name = clip(b.brand.name, 60) || c.brand.name;
    c.brand.short = clip(b.brand.short, 4) || c.brand.short;
  }
  if (b.rateBdtPerInr !== undefined) {
    const r = Number(b.rateBdtPerInr);
    if (!(r > 0 && r < 100)) return res.status(400).json({ error: 'Rate must be a positive number.' });
    c.rateBdtPerInr = r;
  }
  if (b.rateNote) c.rateNote = { en: clip(b.rateNote.en, 200), bn: clip(b.rateNote.bn, 200) };
  if (b.testBanner) c.testBanner = { en: clip(b.testBanner.en, 200), bn: clip(b.testBanner.bn, 200) };
  if (b.splash && typeof b.splash.enabled === 'boolean') c.splash.enabled = b.splash.enabled;
  await save();
  res.json({ config: c });
});

app.patch('/api/admin/requests/:id', requireAdmin, async (req, res) => {
  const r = store.requests.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Not found.' });
  const status = req.body?.status;
  if (status !== undefined) {
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });
    if (status !== r.status) {
      r.history.push({ at: new Date().toISOString(), from: r.status, to: status });
      r.status = status;
    }
  }
  if (req.body?.note !== undefined) r.note = clip(req.body.note, 500);
  await save();
  res.json({ request: r });
});

// Admin panel and public site (static files from public/ and admin/).
app.use('/admin', express.static(path.join(ROOT, 'admin'), { extensions: ['html'] }));
app.use(express.static(path.join(ROOT, 'public'), { extensions: ['html'] }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Bad JSON.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

await load();
app.listen(PORT, () => console.log(`CareBridge test server on port ${PORT}`));
