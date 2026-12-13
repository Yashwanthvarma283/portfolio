import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/kerbMotion';

const N = 110;
const W = 600;
const B = 420;
const H = 480;
const ss = (a, b, x) => {
  const m = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return m * m * (3 - 2 * m);
};

const shapes = [
  // 0 · Level I: Low high-frequency signal ripple
  (u) => [W * u, B - 24 - 14 * Math.abs(Math.sin(u * Math.PI * 15)) - 6 * Math.sin(u * 40 + 1)],
  // 1 · Level II: Smooth carrier wave
  (u) => [W * u, B - 110 - 68 * Math.sin(u * Math.PI * 2.4 + 0.5)],
  // 2 · Level III: Steep high-throughput shoulder
  (u) => {
    const h = u < 0.6 ? Math.pow(ss(0, 0.6, u), 1.3) : 1 - 0.94 * ss(0.6, 0.88, u);
    return [W * u, B - 16 - 260 * h];
  },
  // 3 · Level IV: Curling crest / autonomous agent loop
  (u) => {
    if (u < 0.7) {
      const t = u / 0.7;
      return [343 * t, B - (B - 155) * Math.pow(ss(0, 1, t), 1.15)];
    }
    const th = (-140 + ((u - 0.7) / 0.3) * 168) * (Math.PI / 180);
    return [392 + 64 * Math.cos(th), 196 + 64 * Math.sin(th)];
  },
];

const pathOf = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');

/**
 * Ported from day25-tidemark-surf-kit/site/components/Levels.tsx
 * "The Wave Grows With You": A 110-point mathematical SVG waveform morphs continuously
 * across 4 complexity states while syncing with the right-hand ruled engineering ledger.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function TidemarkLevels({ data }) {
  const lineRef = useRef(null);
  const fillRef = useRef(null);
  const foamRef = useRef(null);
  const [active, setActive] = useState(0);
  const targetRef = useRef(0);
  const curRef = useRef(0);

  useEffect(() => {
    targetRef.current = active;
  }, [active]);

  useEffect(() => {
    const still = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();

    const draw = (m, t) => {
      const k = Math.min(2, Math.floor(m));
      const f = m - k;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const a = shapes[k](u);
        const b = shapes[k + 1](u);
        const br = still ? 0 : Math.sin(t * 1.3 + i * 0.21) * 2.4 + Math.sin(t * 0.8 - i * 0.09) * 1.6;
        pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + br]);
      }
      const d = pathOf(pts);
      lineRef.current?.setAttribute('d', d);
      const e = pts[N - 1];
      fillRef.current?.setAttribute('d', d + ` L${e[0].toFixed(1)} ${B} L0 ${B} Z`);
      foamRef.current?.setAttribute('transform', `translate(${e[0].toFixed(1)} ${e[1].toFixed(1)})`);
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      curRef.current += (targetRef.current - curRef.current) * (1 - Math.exp(-8 * dt));
      draw(curRef.current, now / 1000);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!data) return null;
  const items = (data.items || []).slice(0, 4);

  return (
    <section
      id={data.id || 'levels'}
      style={{
        background: 'var(--studio)',
        color: 'var(--ink)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div
        className="tm-grid"
        style={{
          maxWidth: 1360,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
          gap: 'clamp(36px, 5vw, 68px)',
          alignItems: 'center',
        }}
      >
        {/* Left: Statement + Live Mathematical Morphing SVG Wave */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 12 }}>
            <span className="dot" />
            <span>{data.eyebrow || 'DAY 25 · TIDEMARK MORPHING WAVEFORM'}</span>
          </div>
          <h2 className="h-lg" style={{ margin: 0 }}>
            {data.title || 'THE SYSTEM SCALES WITH YOU.'}
          </h2>
          <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>
            {data.copy ||
              'Click any tier on the right ledger to morph the 110-point mathematical waveform from foundational prototypes up to autonomous multi-agent production.'}
          </p>

          <div
            style={{
              marginTop: 24,
              background: 'var(--ink)',
              border: '2px solid var(--ink)',
              padding: 16,
              boxShadow: '0 22px 44px rgba(20,20,19,0.16)',
            }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} fill="none" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <path
                d={`M0 ${B} C100 ${B - 6} 200 ${B + 8} 300 ${B + 2} C400 ${B - 4} 500 ${B + 8} 600 ${B} L600 ${H} L0 ${H} Z`}
                fill="rgba(244,241,234,0.08)"
              />
              <path ref={fillRef} fill="rgba(221,90,43,0.24)" />
              <path
                ref={lineRef}
                stroke="var(--orange)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g ref={foamRef}>
                <circle cx="-2" cy="-2" r="6" fill="var(--snow)" stroke="var(--orange)" strokeWidth="2" />
                <circle cx="9" cy="6" r="3.5" fill="var(--snow)" stroke="var(--orange)" strokeWidth="1.5" />
              </g>
            </svg>
            <div
              className="t-mono tm-wave-foot"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 8,
                color: 'var(--snow)',
                paddingTop: 10,
                borderTop: '1px solid rgba(244,241,234,0.16)',
              }}
            >
              <span>ACTIVE TIER: {items[active]?.n} · {items[active]?.name}</span>
              <span style={{ color: 'var(--orange)' }}>110-PT SPLINE MORPH</span>
            </div>
          </div>
        </div>

        {/* Right: Ruled 4-Tier Ledger */}
        <div style={{ borderTop: '2px solid var(--ink)' }}>
          {items.map((l, i) => {
            const on = i === active;
            return (
              <div
                key={l.n || i}
                onClick={() => setActive(i)}
                data-cursor="MORPH WAVE"
                style={{
                  padding: '24px 20px',
                  borderBottom: '1px solid var(--line-strong)',
                  background: on ? 'var(--ink)' : 'transparent',
                  color: on ? 'var(--snow)' : 'var(--ink)',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                <div className="tm-row-head" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 16,
                        color: 'var(--orange)',
                      }}
                    >
                      {l.n}
                    </span>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 20,
                        margin: 0,
                      }}
                    >
                      {l.name}
                    </h3>
                  </div>
                  <span className="t-mono" style={{ color: 'var(--orange)', fontSize: 11 }}>
                    {l.does}
                  </span>
                </div>
                <p
                  style={{
                    marginTop: 10,
                    marginBottom: 0,
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: on ? 'rgba(244,241,234,0.78)' : 'var(--muted)',
                  }}
                >
                  {l.line}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
