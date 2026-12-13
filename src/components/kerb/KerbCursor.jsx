import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/kerbMotion';

/**
 * Clean, non-intrusive cursor accent:
 * - Keeps the native OS pointer visible at all times (zero lag, zero hidden cursor).
 * - Adds a subtle 20px hairline ring that tracks tightly around the cursor tip.
 * - Shows a compact offset pill beside (never covering) [data-cursor] targets.
 */
export default function KerbCursor() {
  const ring = useRef(null);
  const pill = useRef(null);
  const [label, setLabel] = useState('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    setEnabled(true);
    return undefined;
  }, []);

  useEffect(() => {
    if (!enabled || !ring.current || !pill.current) return undefined;

    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.16, ease: 'power3.out' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.16, ease: 'power3.out' });
    const px = gsap.quickTo(pill.current, 'x', { duration: 0.18, ease: 'power3.out' });
    const py = gsap.quickTo(pill.current, 'y', { duration: 0.18, ease: 'power3.out' });

    let shown = false;

    const move = (e) => {
      if (!shown) {
        shown = true;
        gsap.set([ring.current, pill.current], { x: e.clientX, y: e.clientY });
        gsap.to(ring.current, { opacity: 1, duration: 0.2 });
      }
      rx(e.clientX);
      ry(e.clientY);
      px(e.clientX);
      py(e.clientY);
    };

    const over = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;

      const isInput = Boolean(t.closest('input, textarea, select'));
      if (isInput) {
        setLabel('');
        gsap.to(ring.current, { opacity: 0, scale: 0.7, duration: 0.18 });
        gsap.to(pill.current, { opacity: 0, scale: 0.9, duration: 0.15 });
        return;
      }

      const labelled = t.closest('[data-cursor]');
      const rawLabel = labelled?.dataset?.cursor || '';
      const isEnter = rawLabel.toLowerCase().trim() === 'enter';
      const effectiveLabel = isEnter ? '' : rawLabel;
      const interactive = Boolean(t.closest('a, button, [role="button"], [data-magnetic]'));

      setLabel(effectiveLabel);

      gsap.to(ring.current, {
        opacity: shown ? 1 : 0,
        scale: interactive ? 1.35 : 1,
        borderColor: interactive ? '#EC6A2C' : 'rgba(236, 106, 44, 0.55)',
        duration: 0.22,
        ease: 'power3.out',
      });

      gsap.to(pill.current, {
        opacity: effectiveLabel ? 1 : 0,
        scale: effectiveLabel ? 1 : 0.92,
        duration: 0.18,
        ease: 'power2.out',
      });
    };

    const leaveWindow = () => {
      shown = false;
      setLabel('');
      gsap.to([ring.current, pill.current], { opacity: 0, duration: 0.18 });
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('mouseleave', leaveWindow);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.removeEventListener('mouseleave', leaveWindow);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[99995]" aria-hidden>
      {/* Subtle 20px hairline ring around the native cursor */}
      <div
        ref={ring}
        style={{
          borderColor: 'rgba(236, 106, 44, 0.55)',
          width: 20,
          height: 20,
          marginLeft: -10,
          marginTop: -10,
        }}
        className="absolute left-0 top-0 rounded-full border-[1.5px] opacity-0"
      />

      {/* Compact offset context pill (never covers the pointer tip) */}
      <div
        ref={pill}
        style={{
          marginLeft: 16,
          marginTop: 18,
          backgroundColor: '#0E0F11',
          border: '1px solid rgba(236, 106, 44, 0.65)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
        }}
        className="absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 opacity-0"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#EC6A2C]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6F6F4] whitespace-nowrap">
          {label}
        </span>
      </div>
    </div>
  );
}
