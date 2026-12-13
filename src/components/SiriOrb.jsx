import { useEffect, useRef } from 'react';

// The Siri orb: a dark glass sphere with four colour blooms that swirl and swell with sound.
// `getLevel()` returns 0..1 and is polled every frame (no React re-renders).
export default function SiriOrb({ size = 56, getLevel, speed = 1, active = false }) {
  const root = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    let raf;
    let cur = 0;
    const loop = () => {
      const target = getLevel ? getLevel() : 0.1;
      cur += (target - cur) * 0.18;
      if (root.current) {
        root.current.style.setProperty('--l', cur.toFixed(3));
      }
      if (ring.current) {
        const s = 1 + cur * (active ? 0.24 : 0.08);
        ring.current.style.transform = `scale(${s.toFixed(3)})`;
        ring.current.style.opacity = String(Math.min(0.95, 0.22 + cur * 0.8));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [getLevel, active]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <span
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-full border border-white/25 transition-opacity"
        style={{
          background: 'radial-gradient(circle, rgba(191,90,242,0.22) 0%, rgba(100,210,255,0.12) 55%, transparent 74%)',
        }}
      />
      <div ref={root} className="siri-orb" style={{ width: size, height: size, '--spd': 1 / speed }} aria-hidden="true">
        <div className="siri-inner">
          <span className="siri-blob siri-b1" />
          <span className="siri-blob siri-b2" />
          <span className="siri-blob siri-b3" />
          <span className="siri-blob siri-b4" />
        </div>
        <span className="siri-core" />
        <span className="siri-gloss" />
      </div>
    </div>
  );
}
