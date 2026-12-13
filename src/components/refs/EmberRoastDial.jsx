import React, { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/kerbMotion';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

const ANGLES = [-66, -22, 22, 66];
const fillFor = (angle) => 100 - ((angle + 90) / 180) * 100;

/**
 * Ported from day-5-ember/site/components/RoastDial.tsx
 * Half-circle precision needle gauge over a rotating blueprint drum.
 * Clicking stop pills or scrolling turns the needle (-66deg -> +66deg), fills the arc,
 * and swaps the active engineering/HR pillar.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function EmberRoastDial({ data }) {
  const rootRef = useRef(null);
  const needleRef = useRef(null);
  const fillRef = useRef(null);
  const trayRef = useRef(null);
  const [active, setActive] = useState(0);

  const stops = (data?.stops || []).slice(0, 4);

  useEffect(() => {
    if (!needleRef.current || !fillRef.current) return;
    const angle = ANGLES[active] ?? ANGLES[0];
    if (prefersReducedMotion()) {
      gsap.set(needleRef.current, { rotation: angle, svgOrigin: '200 200' });
      gsap.set(fillRef.current, { strokeDashoffset: fillFor(angle) });
      return;
    }
    gsap.to(needleRef.current, {
      rotation: angle,
      svgOrigin: '200 200',
      duration: 0.65,
      ease: 'power3.out',
    });
    gsap.to(fillRef.current, {
      strokeDashoffset: fillFor(angle),
      duration: 0.65,
      ease: 'power3.out',
    });
    if (trayRef.current) {
      gsap.to(trayRef.current, {
        rotation: -18 + active * 12,
        duration: 0.75,
        ease: 'power2.out',
      });
    }
  }, [active]);

  if (!data || !stops.length) return null;
  const current = stops[active] || stops[0];

  return (
    <section
      ref={rootRef}
      id={data.id || 'dial'}
      style={{
        background: 'var(--ink)',
        color: 'var(--snow)',
        padding: 'clamp(80px, 9vw, 136px) var(--pad)',
        borderTop: '1px solid rgba(244,241,234,0.12)',
      }}
    >
      <div
        className="ember-dial-grid"
        style={{
          maxWidth: 1360,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
          gap: 'clamp(36px, 5vw, 68px)',
          alignItems: 'center',
        }}
      >
        {/* Left: Active Pillar Readout + Stop Pills */}
        <div>
          <div className="eyebrow" style={{ color: 'rgba(244,241,234,0.65)', marginBottom: 14 }}>
            <span className="dot" style={{ background: 'var(--orange)' }} />
            <span>{data.eyebrow || 'DAY 05 · EMBER PRECISION GAUGE DIAL'}</span>
          </div>
          <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
            {data.title || 'CORE PILLAR CALIBRATION.'}
          </h2>

          <div
            style={{
              marginTop: 32,
              padding: 28,
              background: 'rgba(244,241,234,0.04)',
              border: '1px solid rgba(244,241,234,0.16)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(24px, 2.6vw, 36px)',
                  color: 'var(--orange)',
                }}
              >
                {current.name}
              </span>
              <span className="t-mono" style={{ color: 'rgba(244,241,234,0.55)' }}>
                {current.sub}
              </span>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(244,241,234,0.82)', marginTop: 14 }}>
              {current.notes}
            </p>
            <div
              className="t-mono"
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid rgba(244,241,234,0.14)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 18,
                color: 'rgba(244,241,234,0.65)',
              }}
            >
              <span>METRIC: <strong style={{ color: 'var(--snow)' }}>{current.time}</strong></span>
              <span>BENCHMARK: <strong style={{ color: 'var(--snow)' }}>{current.temp}</strong></span>
              <span style={{ color: 'var(--orange)', fontWeight: 700 }}>{current.best}</span>
            </div>
          </div>

          {/* Interactive Stop Selector Pills */}
          <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {stops.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setActive(i)}
                  className="t-mono"
                  style={{
                    padding: '11px 18px',
                    background: on ? 'var(--orange)' : 'transparent',
                    color: on ? 'var(--ink)' : 'var(--snow)',
                    border: `1px solid ${on ? 'var(--orange)' : 'rgba(244,241,234,0.24)'}`,
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                  }}
                >
                  0{i + 1} · {s.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Half-Circle Gauge + Rotating Drum */}
        <div
          className="ember-dial-stage"
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 520,
            aspectRatio: '1 / 1',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '14%',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '2px solid rgba(221,90,43,0.45)',
              boxShadow: '0 32px 64px rgba(0,0,0,0.55)',
            }}
          >
            <div ref={trayRef} style={{ position: 'absolute', inset: 0 }}>
              {stops.map((s, i) => {
                const img =
                  s.image ||
                  makeArchitectureSvg({
                    code: `STOP-0${i + 1}`,
                    title: s.name,
                    subtitle: s.sub,
                    nodes: [s.time, s.temp, s.best],
                    variant: i,
                  });
                return (
                  <img
                    key={s.name}
                    src={img}
                    alt={s.name}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: i === active ? 1 : 0,
                      transition: 'opacity 0.45s ease',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <svg
            viewBox="0 0 400 400"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              overflow: 'visible',
            }}
          >
            <path
              d="M 34 200 A 166 166 0 0 1 366 200"
              stroke="rgba(244,241,234,0.18)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path
              ref={fillRef}
              d="M 34 200 A 166 166 0 0 1 366 200"
              stroke="var(--orange)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={fillFor(ANGLES[0])}
            />
            {stops.map((s, i) => {
              const a = ((ANGLES[i] - 90) * Math.PI) / 180;
              const x1 = 200 + Math.cos(a) * 176;
              const y1 = 200 + Math.sin(a) * 176;
              const x2 = 200 + Math.cos(a) * 190;
              const y2 = 200 + Math.sin(a) * 190;
              const lx = 200 + Math.cos(a) * 214;
              const ly = 200 + Math.sin(a) * 214;
              return (
                <g key={s.name} onClick={() => setActive(i)} style={{ cursor: 'pointer' }}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--snow)" strokeWidth="2" />
                  <text
                    x={lx}
                    y={ly + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="var(--font-display)"
                    fill={i === active ? 'var(--orange)' : 'var(--snow)'}
                  >
                    0{i + 1}
                  </text>
                </g>
              );
            })}
            <g ref={needleRef}>
              <path d="M200 24 L208 46 L192 46 Z" fill="var(--orange)" />
              <circle cx="200" cy="16" r="4" fill="var(--orange)" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
