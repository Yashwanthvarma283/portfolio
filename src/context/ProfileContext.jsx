import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PERSONAS } from '../data/personas';
import { portfolioData as defaultPortfolioData } from '../data/portfolioData';
import { signOutOwner } from '../lib/ownerAuth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ScrollTrigger } from '../lib/gsap';

const ProfileContext = createContext(null);
const STORE_KEY = 'yr_persona';
const DATA_KEY = 'yr_portfolio_data_v2';
const PUBLIC_IDS = ['hr'];

function initialPersona() {
  try {
    const as = new URLSearchParams(window.location.search).get('as');
    if (PUBLIC_IDS.includes(as)) return as;
  } catch { /* noop */ }
  return null;
}

function loadInitialData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultPortfolioData, ...parsed };
    }
  } catch { /* noop */ }
  return defaultPortfolioData;
}

export function ProfileProvider({ children }) {
  const [personaId, setPersonaId] = useState(initialPersona);
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerAuthenticated, setOwnerAuthenticated] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [data, setData] = useState(loadInitialData);

  // Sync from Supabase site_content if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let alive = true;
    supabase
      .from('site_content')
      .select('key, value')
      .eq('key', 'portfolio_master')
      .maybeSingle()
      .then(({ data: row }) => {
        if (alive && row?.value) {
          const merged = { ...defaultPortfolioData, ...row.value };
          setData(merged);
          try {
            localStorage.setItem(DATA_KEY, JSON.stringify(merged));
          } catch { /* noop */ }
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const savePortfolioData = useCallback(async (nextData) => {
    setData(nextData);
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(nextData));
    } catch { /* noop */ }
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('site_content').upsert(
          { key: 'portfolio_master', value: nextData, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
      } catch { /* noop */ }
    }
    setTimeout(() => ScrollTrigger.refresh(), 120);
  }, []);

  const resetPortfolioData = useCallback(() => {
    setData(defaultPortfolioData);
    try {
      localStorage.removeItem(DATA_KEY);
    } catch { /* noop */ }
    setTimeout(() => ScrollTrigger.refresh(), 120);
  }, []);

  const pick = useCallback((id) => {
    if (PERSONAS[id]?.upcoming) return;
    if (id === 'owner') {
      // Always require email & password sign-in when selecting Yashwanth Varma
      setOwnerModalOpen(true);
      return;
    }
    try {
      localStorage.setItem(STORE_KEY, id);
    } catch { /* noop */ }
    setPersonaId(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
    setTimeout(() => ScrollTrigger.refresh(), 150);
  }, []);

  const ownerSignedIn = useCallback(() => {
    setOwnerModalOpen(false);
    setOwnerAuthenticated(true);
    setPersonaId('owner');
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    setTimeout(() => ScrollTrigger.refresh(), 150);
  }, []);

  const switchProfile = useCallback(() => {
    setPersonaId(null);
    setEditorOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    await signOutOwner();
    setOwnerAuthenticated(false);
    setEditorOpen(false);
    setPersonaId(null);
  }, []);

  useEffect(() => {
    if (!window.lenis) return;
    if (personaId && !editorOpen) window.lenis.start();
    else window.lenis.stop();
  }, [personaId, editorOpen]);

  const value = {
    personaId,
    persona: personaId ? PERSONAS[personaId] : null,
    isOwner: ownerAuthenticated,
    editorOpen,
    setEditorOpen,
    data,
    savePortfolioData,
    resetPortfolioData,
    pick,
    setPersonaId,
    switchProfile,
    signOut,
    ownerSignedIn,
    ownerModalOpen,
    closeOwnerModal: () => setOwnerModalOpen(false),
  };

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export const useProfile = () => useContext(ProfileContext);
