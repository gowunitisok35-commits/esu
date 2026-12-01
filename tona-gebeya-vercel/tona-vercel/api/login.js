import { passwordOk, makeToken } from '../lib/util.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!passwordOk(req.body?.password)) return res.status(401).json({ error: 'Wrong password' });
  res.status(200).json({ token: makeToken() });
}
