import crypto from 'node:crypto';

function safeEqualText(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verify owner email & password against server-side environment variables.
 * Never returns or logs the configured credentials.
 */
export function verifyOwnerCredentials(email, password, env = process.env) {
  const expectedEmail = (env.OWNER_EMAIL || '').trim().toLowerCase();
  const expectedPassword = env.OWNER_PASSWORD || '';

  if (!expectedEmail || !expectedPassword) {
    return { ok: false, status: 503, code: 'not_configured' };
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!cleanEmail || !rawPassword) {
    return { ok: false, status: 401, code: 'invalid' };
  }

  const emailMatch = safeEqualText(cleanEmail, expectedEmail);
  const passwordMatch = safeEqualText(rawPassword, expectedPassword);

  if (!emailMatch || !passwordMatch) {
    return { ok: false, status: 401, code: 'invalid' };
  }

  return { ok: true, status: 200 };
}
