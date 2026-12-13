import React, { useState } from 'react';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

/**
 * Ported from day-18-cairnline/site/components/TrekArc.tsx
 * Giant Rotating Orbital Arc (R = 340px) with clickable circular orbs and
 * bottom glass telemetry dock showing live project metrics and direct links.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function CairnTrekArc({ data }) {
  const items = data?.items || [];
  const [active, setActive] = useState(0);

  if (!data || !items.length) return null;
  const current = items[active] || items[0];

  const currentBg =
    current.image ||
    makeArchitectureSvg({
      code: current.code || `ORB-0${active + 1}`,
      title: current.name,
      subtitle: current.r,
      nodes: current.stack || ['AI', 'FULL-STACK', 'CLOUD'],
      variant: active,
    });

  return (
    <section
      id={data.id || 'trek-arc'}
      style={{
        position: 'relative',
        minHeight: 740,
        background: 'var(--ink)',
        color: 'var(--snow)',
        padding: 'clamp(76px, 9vw, 124px) var(--pad)',
        overflow: 'hidden',
        borderTop: '1px solid rgba(244,241,234,0.12)',
      }}
    >
      {/* Subtle architectural blueprint backdrop */}
      <img
        src={currentBg}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.14,
          pointerEvents: 'none',
          transition: 'opacity 0.4s ease',
        }}
      />

      <div
        className="cta-grid"
        style={{
          maxWidth: 1360,
          margin: '0 auto',
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
          gap: 44,
          alignItems: 'center',
        }}
      >
        {/* Left Copy & Telemetry Dock */}
        <div>
          <span
            className="t-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              background: 'rgba(221,90,43,0.18)',
              border: '1px solid var(--orange)',
              color: 'var(--orange)',
              marginBottom: 18,
            }}
          >
            <b>ORBITAL ARC</b> · {data.eyebrow || 'DAY 18 · CAIRNLINE ORBITAL SHOWCASE'}
          </span>

          <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
            {data.heading || 'SPIN THE ORBITAL ARCHIVE.'}
          </h2>
          <p
            style={{
              marginTop: 16,
              fontSize: 16,
              lineHeight: 1.6,
              color: 'rgba(244,241,234,0.78)',
              maxWidth: 520,
            }}
          >
            {current.lede || data.lede}
          </p>

          {/* Bottom Telemetry Card (dcard glass from TrekArc.tsx) */}
          <div
            style={{
              marginTop: 32,
              background: 'rgba(244,241,234,0.05)',
              border: '1px solid rgba(244,241,234,0.2)',
              padding: 24,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: 18,
              alignItems: 'center',
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                PROJECT CODE
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 18,
                  color: 'var(--orange)',
                  marginTop: 4,
                }}
              >
                {current.days}
              </div>
            </div>
            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                DOMAIN
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  color: 'var(--snow)',
                  marginTop: 4,
                }}
              >
                {current.lvl}
              </div>
            </div>
            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                KEY METRIC
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  color: 'var(--snow)',
                  marginTop: 4,
                }}
              >
                {current.alt}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {current.href && (
                <a
                  href={current.href}
                  target="_blank"
                  rel="noreferrer"
                  className="t-mono"
                  style={{
                    padding: '10px 14px',
                    background: 'var(--orange)',
                    color: 'var(--ink)',
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                >
                  EXPLORE ↗
                </a>
              )}
            </div>
          </div>

          {/* Pager Dots */}
          <div className="cta-pager" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            {items.map((k, i) => (
              <button
                key={k.n}
                type="button"
                onClick={() => setActive(i)}
                className="t-mono"
                style={{
                  padding: '7px 12px',
                  background: i === active ? 'var(--orange)' : 'rgba(244,241,234,0.08)',
                  color: i === active ? 'var(--ink)' : 'var(--snow)',
                  border: '1px solid rgba(244,241,234,0.2)',
                  fontWeight: 700,
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                0{i + 1} · {k.n}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Orbital Wheel of Circular Project Orbs */}
        <div
          className="cta-wheel-wrap"
          style={{
            position: 'relative',
            height: 480,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="cta-wheel"
            style={{
              position: 'relative',
              width: 480,
              height: 480,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
          {/* Orbital Ring SVG */}
          <svg
            viewBox="0 0 480 480"
            style={{
              position: 'absolute',
              width: 460,
              height: 460,
              pointerEvents: 'none',
            }}
          >
            <circle
              cx="240"
              cy="240"
              r="185"
              fill="none"
              stroke="rgba(244,241,234,0.16)"
              strokeDasharray="6 6"
              strokeWidth="1.5"
            />
            <circle
              cx="240"
              cy="240"
              r="110"
              fill="none"
              stroke="rgba(221,90,43,0.3)"
              strokeWidth="1"
            />
          </svg>

          {items.map((k, i) => {
            const total = items.length;
            const angle = ((i - active) / total) * Math.PI * 2 - Math.PI / 2;
            const radius = i === active ? 0 : 185;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isCenter = i === active;

            return (
              <div
                key={k.n}
                onClick={() => setActive(i)}
                data-cursor="ORBIT"
                style={{
                  position: 'absolute',
                  width: isCenter ? 196 : 108,
                  height: isCenter ? 196 : 108,
                  borderRadius: '50%',
                  transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
                  background: isCenter ? 'var(--orange)' : '#1d1e1b',
                  color: isCenter ? 'var(--ink)' : 'var(--snow)',
                  border: isCenter ? '3px solid var(--snow)' : '1px solid rgba(244,241,234,0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 16,
                  textAlign: 'center',
                  cursor: 'pointer',
                  zIndex: isCenter ? 10 : 5,
                  boxShadow: isCenter ? '0 24px 60px rgba(221,90,43,0.45)' : '0 12px 28px rgba(0,0,0,0.45)',
                  transition: 'all 0.55s cubic-bezier(.22,1,.36,1)',
                }}
              >
                <span className="t-mono" style={{ fontSize: 10, opacity: 0.8 }}>
                  {k.days}
                </span>
                <strong
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: isCenter ? 16 : 11,
                    lineHeight: 1.15,
                    marginTop: 6,
                  }}
                >
                  {k.n}
                </strong>
                {isCenter && (
                  <span className="t-mono" style={{ fontSize: 10, marginTop: 8, fontWeight: 700 }}>
                    {k.r}
                  </span>
                )}
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
