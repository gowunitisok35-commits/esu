import { isAdmin, validate, cleanUsername, saveImage, readAll, writeProduct, newId } from '../lib/util.js';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(await readAll());
    }
    if (req.method === 'POST') {
      if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required' });
      const b = req.body || {};
      const err = validate(b); if (err) return res.status(400).json({ error: err });
      const images = (await Promise.all((b.images || []).slice(0, 3).map(saveImage))).filter(Boolean);
      if (!images.length) return res.status(400).json({ error: 'Cover image is required' });
      const p = {
        id: newId(), name: String(b.name).trim(), description: String(b.description || '').trim(),
        price: Number(b.price), telegram: cleanUsername(b.telegram), city: 'Sodo', images, createdAt: Date.now()
      };
      await writeProduct(p);
      return res.status(201).json(p);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error: ' + e.message });
  }
}
