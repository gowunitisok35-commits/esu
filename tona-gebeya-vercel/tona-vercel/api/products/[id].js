import { del } from '@vercel/blob';
import { isAdmin, validate, cleanUsername, saveImage, deleteImages, findBlob, writeProduct } from '../../lib/util.js';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export default async function handler(req, res) {
  try {
    if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required' });
    const id = String(req.query.id || '');
    if (!/^[a-f0-9]+$/.test(id)) return res.status(400).json({ error: 'Bad id' });
    const blob = await findBlob(id);
    if (!blob) return res.status(404).json({ error: 'Product not found' });
    const prod = await fetch(blob.url, { cache: 'no-store' }).then(r => r.json());

    if (req.method === 'DELETE') {
      await deleteImages(prod.images);
      await del(blob.url);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'PUT') {
      const b = req.body || {};
      const err = validate(b); if (err) return res.status(400).json({ error: err });
      let images = prod.images;
      if (Array.isArray(b.images) && b.images.length) {
        images = (await Promise.all(b.images.slice(0, 3).map(x =>
          x.startsWith('http') ? (prod.images.includes(x) ? x : null) : saveImage(x)))).filter(Boolean);
        if (!images.length) return res.status(400).json({ error: 'Cover image is required' });
        await deleteImages(prod.images.filter(x => !images.includes(x)));
      }
      const next = { ...prod, name: String(b.name).trim(), description: String(b.description || '').trim(),
        price: Number(b.price), telegram: cleanUsername(b.telegram), images };
      await writeProduct(next);
      await del(blob.url); // remove the old version
      return res.status(200).json(next);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error: ' + e.message });
  }
}
