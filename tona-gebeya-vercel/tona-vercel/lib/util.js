import crypto from 'crypto';
import { put, list, del } from '@vercel/blob';

const SECRET = process.env.ADMIN_PASSWORD || 'change-me';

// ---- admin token (stateless: works across serverless calls) ----
export function makeToken() {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const sig = crypto.createHmac('sha256', SECRET).update(String(exp)).digest('hex');
  return `${exp}.${sig}`;
}
export function isAdmin(req) {
  const t = String(req.headers.authorization || '').replace('Bearer ', '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = crypto.createHmac('sha256', SECRET).update(exp).digest('hex');
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
export function passwordOk(pw) {
  const a = Buffer.from(String(pw || '')), b = Buffer.from(SECRET);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---- validation ----
export function cleanUsername(u) {
  return String(u || '').trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
}
export function validate(b) {
  if (!String(b.name || '').trim()) return 'Product name is required';
  const price = Number(b.price);
  if (b.price === '' || !Number.isFinite(price) || price < 0) return 'Price must be a valid number';
  if (!/^[A-Za-z0-9_]{5,32}$/.test(cleanUsername(b.telegram))) return 'Enter a valid Telegram username (5–32 letters, numbers or _)';
  return null;
}

// ---- images in Vercel Blob ----
export async function saveImage(dataUrl) {
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const blob = await put(`images/img.${ext}`, Buffer.from(m[2], 'base64'), {
    access: 'public', addRandomSuffix: true, contentType: `image/${m[1] === 'jpg' ? 'jpeg' : m[1]}`
  });
  return blob.url;
}
export async function deleteImages(urls) {
  const mine = (urls || []).filter(u => /\.blob\.vercel-storage\.com\//.test(u));
  if (mine.length) await del(mine);
}

// ---- products: one JSON file per product in Vercel Blob ----
export async function listProductBlobs() {
  const out = []; let cursor;
  do {
    const r = await list({ prefix: 'products/', limit: 1000, cursor });
    out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
export async function readAll() {
  const blobs = await listProductBlobs();
  const items = await Promise.all(blobs.map(b =>
    fetch(b.url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)));
  return items.filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
}
export async function findBlob(id) {
  const r = await list({ prefix: `products/${id}-` });
  return r.blobs[0] || null;
}
export async function writeProduct(p) {
  await put(`products/${p.id}-.json`, JSON.stringify(p), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json', cacheControlMaxAge: 60
  });
}
export function newId() { return crypto.randomBytes(6).toString('hex'); }
