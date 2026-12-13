import { verifyOwnerCredentials } from '../../server/verifyOwner.js';

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { Allow: 'POST', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, code: 'method_not_allowed' }),
    };
  }

  let body = {};
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    body = {};
  }

  const result = verifyOwnerCredentials(body.email, body.password, process.env);

  return {
    statusCode: result.status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result.ok ? { ok: true } : { ok: false, code: result.code }),
  };
}
