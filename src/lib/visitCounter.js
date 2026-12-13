import { supabase, isSupabaseConfigured } from './supabase';

const STORAGE_PREFIX = 'yr_visit_counter_v2_';
const incrementedThisLoad = new Set();

function readLocalCount(key, fallback) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    const parsed = raw !== null ? Number.parseInt(raw, 10) : NaN;
    return Number.isFinite(parsed) && parsed >= fallback ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalCount(key, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, String(value));
  } catch { /* storage blocked */ }
}

/**
 * Increments the visit counter once per page load/visit for a given key.
 * Uses localStorage immediately and syncs with Supabase RPC if configured.
 */
export function bumpLocalVisitCount(key = 'global', seed = 0) {
  const current = readLocalCount(key, seed);
  if (incrementedThisLoad.has(key)) {
    return current;
  }
  incrementedThisLoad.add(key);
  const next = current + 1;
  writeLocalCount(key, next);
  return next;
}

export async function bumpGlobalVisitCount(key = 'global', seed = 0) {
  const localVal = bumpLocalVisitCount(key, seed);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.rpc('increment_visit_counter', {
        counter_key: key,
        seed,
      });
      if (!error && typeof data === 'number' && Number.isFinite(data)) {
        writeLocalCount(key, data);
        return data;
      }
    } catch { /* fallback to local count */ }
  }

  return localVal;
}
