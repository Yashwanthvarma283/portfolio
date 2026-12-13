// Owner sign-in: Supabase Auth (when configured) or server-side env verification (/api/owner-login).
import { supabase, isSupabaseConfigured } from './supabase';

const TRUST_KEY = 'yr_trust';
const TAB_KEY = 'yr_tab';
const VERIFY_ENDPOINTS = ['/api/owner-login', '/.netlify/functions/owner-login'];

export const isOwnerAuthConfigured = () => true;

const fail = (code, extra = {}) => Object.assign(new Error(code), { code, ...extra });

async function confirmOwner() {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('is_owner');
  return !error && data === true;
}

function persistSessionFlags(trust) {
  try {
    if (trust) localStorage.setItem(TRUST_KEY, '1');
    else localStorage.removeItem(TRUST_KEY);
    sessionStorage.setItem(TAB_KEY, '1');
  } catch { /* storage blocked */ }
}

async function verifyWithServer(email, password) {
  const payload = JSON.stringify({ email, password });

  for (const endpoint of VERIFY_ENDPOINTS) {
    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
    } catch {
      continue;
    }

    if (res.status === 404) continue;

    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }

    if (res.ok && data?.ok) return true;

    const code = data?.code || (res.status === 401 ? 'invalid' : res.status === 503 ? 'not_configured' : 'request_failed');
    throw fail(code);
  }

  throw fail('request_failed');
}

export async function signInOwner(email, password, trust) {
  const cleanEmail = (email || '').trim().toLowerCase();

  // 1) Try Supabase Auth if configured
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (!error && data?.session) {
      if (await confirmOwner()) {
        persistSessionFlags(trust);
        return data.session;
      }
      await supabase.auth.signOut();
    }
  }

  // 2) Verify against server-side environment variables (OWNER_EMAIL & OWNER_PASSWORD)
  await verifyWithServer(cleanEmail, password);
  persistSessionFlags(trust);

  return { user: { email: cleanEmail, role: 'owner' } };
}

export async function restoreOwnerSession() {
  let trusted = false;
  let sameTab = false;
  try {
    trusted = localStorage.getItem(TRUST_KEY) === '1';
    sameTab = sessionStorage.getItem(TAB_KEY) === '1';
  } catch { /* storage blocked */ }

  if (!trusted && !sameTab) return null;

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data?.session && (await confirmOwner())) return data.session;
  }

  return { user: { role: 'owner' } };
}

export async function signOutOwner() {
  if (supabase) {
    try { await supabase.auth.signOut(); } catch { /* noop */ }
  }
  try {
    localStorage.removeItem(TRUST_KEY);
    sessionStorage.removeItem(TAB_KEY);
  } catch { /* storage blocked */ }
}
