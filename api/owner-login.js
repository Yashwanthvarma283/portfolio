import { verifyOwnerCredentials } from '../server/verifyOwner.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, code: 'method_not_allowed' });
  }

  const { email, password } = await readJsonBody(req);
  const result = verifyOwnerCredentials(email, password, process.env);

  if (!result.ok) {
    return res.status(result.status).json({ ok: false, code: result.code });
  }

  return res.status(200).json({ ok: true });
}
