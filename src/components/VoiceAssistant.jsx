import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Microphone, MicrophoneSlash, X } from '@phosphor-icons/react';
import SiriOrb from './SiriOrb';
import { getVapi, VAPI_ASSISTANT_ID } from '../lib/vapi';

const SPRING = { type: 'spring', stiffness: 280, damping: 24, mass: 0.85 };
const LABEL = { idle: 'Tap to talk', connecting: 'Connecting', listening: 'Listening', speaking: 'Speaking', error: '' };
const SPEED = { idle: 0.75, connecting: 2.4, listening: 1.25, speaking: 1.85, error: 0.4 };
const BAR_WEIGHTS = [0.45, 0.78, 1.0, 0.78, 0.45];

export default function VoiceAssistant({ personaId }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | connecting | listening | speaking | error
  const [lines, setLines] = useState({ user: '', assistant: '' });
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState(false);
  const [hovered, setHovered] = useState(false);

  const statusRef = useRef('idle');
  const micRef = useRef(0);
  const volRef = useRef(0);
  const vapiRef = useRef(null);
  const wiredRef = useRef(false);
  const stopMicRef = useRef(null);
  const scrollRef = useRef(null);
  const barRefs = useRef([]);

  const setS = useCallback((s) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  // ── mic level (for the orb while you speak) ─────────────────
  const stopMic = useCallback(() => {
    if (stopMicRef.current) {
      stopMicRef.current();
      stopMicRef.current = null;
    }
    micRef.current = 0;
  }, []);

  const startMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      let raf;
      const tick = () => {
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i += 1) {
          const d = (buf[i] - 128) / 128;
          sum += d * d;
        }
        micRef.current = Math.min(1, Math.sqrt(sum / buf.length) * 4.5);
        raf = requestAnimationFrame(tick);
      };
      tick();
      stopMicRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
      };
    } catch {
      /* the call itself reports permission problems */
    }
  }, []);

  // ── Vapi wiring (once per mount) ────────────────────────────
  const wire = useCallback(async () => {
    const vapi = await getVapi();
    vapiRef.current = vapi;
    if (wiredRef.current) return vapi;
    wiredRef.current = true;
    vapi.on('call-start', () => {
      setS('listening');
      startMic();
    });
    vapi.on('call-end', () => {
      setS('idle');
      stopMic();
      volRef.current = 0;
      setMuted(false);
    });
    vapi.on('speech-start', () => setS('speaking'));
    vapi.on('speech-end', () => {
      if (statusRef.current === 'speaking') setS('listening');
    });
    vapi.on('volume-level', (v) => {
      volRef.current = v;
    });
    vapi.on('message', (m) => {
      if (m?.type !== 'transcript' || !m.transcript) return;
      if (m.role === 'assistant') setLines((l) => ({ ...l, assistant: m.transcript }));
      else setLines({ user: m.transcript, assistant: '' });
    });
    vapi.on('error', (e) => {
      console.error('[vapi]', e);
      setError("I couldn't connect. Check your microphone permission and try again.");
      setS('error');
      stopMic();
    });
    return vapi;
  }, [setS, startMic, stopMic]);

  const start = useCallback(async () => {
    setError('');
    setLines({ user: '', assistant: '' });
    setMuted(false);
    setS('connecting');
    try {
      const vapi = await wire();
      await vapi.start(VAPI_ASSISTANT_ID, { variableValues: { profile: personaId || 'visitor' } });
    } catch (e) {
      console.error('[vapi]', e);
      setError("I couldn't connect. Check your microphone permission and try again.");
      setS('error');
    }
  }, [personaId, setS, wire]);

  const stop = useCallback(() => {
    try {
      vapiRef.current?.stop();
    } catch {
      /* already stopped */
    }
    stopMic();
    setS('idle');
  }, [setS, stopMic]);

  const openPanel = () => {
    setHint(false);
    setHovered(false);
    setOpen(true);
    start();
  };
  const closePanel = () => {
    setOpen(false);
    stop();
  };
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    try {
      vapiRef.current?.setMuted(next);
    } catch {
      /* not in a call */
    }
  };

  // Siri-style ask-for-help hint pill: enters cleanly after intro, re-nudges gently when idle
  useEffect(() => {
    const t1 = setTimeout(() => setHint(true), 1600);
    const t2 = setTimeout(() => setHint(false), 9600);
    const interval = setInterval(() => {
      setHint(true);
      setTimeout(() => setHint(false), 6500);
    }, 30000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Tear down when the profile changes / component unmounts
  useEffect(
    () => () => {
      try {
        vapiRef.current?.stop();
        vapiRef.current?.removeAllListeners?.();
      } catch {
        /* noop */
      }
      stopMic();
      wiredRef.current = false;
    },
    [stopMic]
  );

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  const getLevel = useCallback(() => {
    const t = performance.now();
    switch (statusRef.current) {
      case 'speaking':
        return Math.max(0.32, Math.min(1, volRef.current * 1.75));
      case 'listening':
        return Math.max(0.18 + 0.06 * Math.sin(t / 460), micRef.current);
      case 'connecting':
        return 0.28 + 0.12 * Math.sin(t / 150);
      case 'error':
        return 0.05;
      default:
        return 0.12 + 0.06 * Math.sin(t / 760);
    }
  }, []);

  // Reactive 5-bar waveform inside open assistant dialog (60fps rAF, zero React re-renders)
  useEffect(() => {
    if (!open) return undefined;
    let raf;
    const animateBars = () => {
      const lvl = getLevel();
      const t = performance.now() / 180;
      barRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const wave = 0.5 + 0.5 * Math.sin(t + i * 1.15);
        const h = Math.max(0.22, Math.min(1, 0.22 + lvl * BAR_WEIGHTS[i] * (0.65 + wave * 0.55)));
        bar.style.transform = `scaleY(${h.toFixed(3)})`;
      });
      raf = requestAnimationFrame(animateBars);
    };
    animateBars();
    return () => cancelAnimationFrame(raf);
  }, [open, getLevel]);

  const active = status === 'listening' || status === 'speaking' || status === 'connecting';
  const placeholder = status === 'connecting' ? '' : "Hi, I'm Yashwanth's assistant. Ask me anything.";
  const showHint = !open && (hint || hovered);

  return (
    <>
      {/* corner glow, like Siri lighting the screen edge */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="glow"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: active ? 1 : 0.6, scale: active ? 1.04 : 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="siri-glow fixed right-0 bottom-0 z-[69] pointer-events-none w-[min(95vw,780px)] h-[min(80vh,640px)]"
          />
        )}
      </AnimatePresence>

      <div
        className="fixed z-[70] right-4 bottom-4 sm:right-6 sm:bottom-6 flex flex-col items-end gap-3"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              role="dialog"
              aria-label="Voice assistant"
              initial={{ opacity: 0, scale: 0.76, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.86, y: 18 }}
              transition={SPRING}
              style={{ transformOrigin: 'bottom right' }}
              className="relative w-[min(92vw,376px)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[32px] bg-[rgba(12,10,22,0.92)] backdrop-blur-3xl backdrop-saturate-150 border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.58)] text-white px-5 sm:px-6 pt-7 pb-5"
            >
              <button
                onClick={closePanel}
                aria-label="Close assistant"
                className="absolute top-4 right-4 w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors btn-press"
              >
                <X size={14} weight="bold" />
              </button>

              <div className="flex flex-col items-center">
                <motion.button
                  layoutId="siri-orb"
                  transition={SPRING}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={status === 'idle' || status === 'error' ? start : undefined}
                  aria-label={status === 'idle' || status === 'error' ? 'Talk again' : LABEL[status]}
                  className="relative rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  {status === 'connecting' && <span className="va-orb-spin" aria-hidden="true" />}
                  {active && <span className="va-orb-ring" aria-hidden="true" />}
                  <SiriOrb size={116} getLevel={getLevel} speed={SPEED[status]} active={active} />
                </motion.button>

                {/* Reactive 5-Bar Voice Visualizer */}
                <div className="mt-4 flex h-5 items-center justify-center gap-1.5" aria-hidden="true">
                  {BAR_WEIGHTS.map((_, i) => (
                    <span
                      key={i}
                      ref={(el) => {
                        barRefs.current[i] = el;
                      }}
                      className="h-5 w-1 origin-center rounded-full bg-gradient-to-t from-[#EC6A2C] via-[#bf5af2] to-[#64d2ff] transition-opacity duration-300"
                      style={{ opacity: active ? 1 : 0.35 }}
                    />
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={status}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="mt-2 font-sans text-[11px] uppercase tracking-[0.2em] text-white/60 h-4"
                  >
                    {status === 'error' ? 'Unavailable' : LABEL[status]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div
                ref={scrollRef}
                className="mt-3 min-h-[84px] max-h-[170px] overflow-y-auto text-center siri-fade"
                aria-live="polite"
              >
                {status === 'error' ? (
                  <p className="font-sans text-[15px] leading-snug text-white/70">{error}</p>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${lines.user}-${lines.assistant}-${placeholder}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {lines.user && (
                        <p className="font-sans text-[14px] leading-snug text-white/50 mb-2">{lines.user}</p>
                      )}
                      {lines.assistant ? (
                        <p className="font-sans text-[19px] leading-snug font-medium text-white">{lines.assistant}</p>
                      ) : (
                        !lines.user &&
                        placeholder && (
                          <p className="font-sans text-[16px] leading-snug text-white/60">{placeholder}</p>
                        )
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              <div className="mt-4 flex items-center justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={toggleMute}
                  disabled={!active}
                  aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:hover:bg-white/10 flex items-center justify-center transition-colors"
                >
                  {muted ? <MicrophoneSlash size={19} weight="fill" /> : <Microphone size={19} weight="fill" />}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={active ? stop : start}
                  className="h-11 px-5 rounded-full bg-white/15 hover:bg-white/25 font-sans text-[13px] font-medium transition-colors"
                >
                  {active ? 'End' : 'Talk'}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!open && (
            <div
              key="launcher"
              className="flex items-center gap-3"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              <AnimatePresence>
                {showHint && (
                  <motion.button
                    type="button"
                    onClick={openPanel}
                    initial={{ opacity: 0, x: 18, scale: 0.88 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 14, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="va-hint-pill hidden sm:inline-flex items-center gap-2.5 rounded-full bg-[rgba(14,15,17,0.88)] backdrop-blur-xl border border-white/15 text-white font-sans text-[13px] font-medium px-4 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.42)] cursor-pointer"
                  >
                    <span className="va-ping-dot" aria-hidden="true" />
                    <span>Ask me anything</span>
                  </motion.button>
                )}
              </AnimatePresence>
              <motion.button
                layoutId="siri-orb"
                transition={SPRING}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                onClick={openPanel}
                aria-label="Talk to Yashwanth's voice assistant"
                className="va-orb-wrap rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.42)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="va-orb-ring" aria-hidden="true" />
                <span className="va-orb-ring va-orb-ring-2" aria-hidden="true" />
                <SiriOrb size={60} getLevel={getLevel} speed={SPEED.idle} />
              </motion.button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
