import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/kerbMotion';

const W = 1440;
const H = 420;
const FLOOR = H - 44;
const CY = FLOOR - 135;
const BAR = 1120;
const X0 = (W - BAR) / 2;
const SLEEVE = 210;
const FLANGE = 18;
const PIVOT_L = X0 + SLEEVE + FLANGE;
const PIVOT_R = X0 + BAR - SLEEVE - FLANGE;

const DEFAULT_PLATES = [
  { kg: 25, label: 'AI / LLM RAG', thick: 34, dia: 240, color: '#dd5a2b' },
  { kg: 20, label: 'FULL-STACK', thick: 28, dia: 220, color: '#b7d4e8' },
  { kg: 15, label: 'DSA & CORE CS', thick: 24, dia: 196, color: '#e3dac9' },
  { kg: 10, label: 'CYBER / BIO', thick: 20, dia: 174, color: '#8ab1c7' },
  { kg: 5, label: 'DOCKER / IOT', thick: 16, dia: 152, color: '#c87d55' },
];

/**
 * Ported from triozen-tech-day-11-iron-temple-/site/components/LoadTheBar.tsx
 * Interactive Barbell Stack Loader: scrolling (or clicking any plate pair) slams weighted
 * engineering plates onto both sleeves, bending the SVG shaft and rolling the giant score readout.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function IronLoadBar({ data }) {
  const secRef = useRef(null);
  const plates = data?.plates || DEFAULT_PLATES;
  const [loadedCount, setLoadedCount] = useState(plates.length);

  useEffect(() => {
    if (prefersReducedMotion() || !secRef.current) return;
    const st = ScrollTrigger.create({
      trigger: secRef.current,
      start: 'top 75%',
      end: 'bottom 35%',
      onUpdate: (self) => {
        const c = Math.max(1, Math.min(plates.length, Math.ceil(self.progress * plates.length)));
        setLoadedCount(c);
      },
    });
    return () => st.kill();
  }, [plates.length]);

  const seats = (() => {
    let x = PIVOT_L - FLANGE;
    return plates.map((p) => {
      const c = x - p.thick / 2 - 3;
      x -= p.thick + 4;
      return c;
    });
  })();

  const baseKg = 20;
  const totalKg =
    baseKg +
    plates.slice(0, loadedCount).reduce((sum, p) => sum + p.kg * 2, 0);
  const bend = ((totalKg - baseKg) / 150) * 14;
  const lift = loadedCount === plates.length ? 22 : 0;
  const y = CY - lift;
  const shaftPath = `M ${PIVOT_L} ${y} Q ${W / 2} ${y - bend} ${PIVOT_R} ${y}`;

  if (!data) return null;

  return (
    <section
      ref={secRef}
      id={data.id || 'load-bar'}
      style={{
        background: 'var(--ink)',
        color: 'var(--snow)',
        padding: 'clamp(76px, 9vw, 128px) var(--pad)',
        borderTop: '1px solid rgba(244,241,234,0.12)',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'rgba(244,241,234,0.6)', marginBottom: 12 }}>
              <span className="dot" style={{ background: 'var(--orange)' }} />
              <span>{data.eyebrow || 'DAY 11 · IRON TEMPLE BARBELL BENCHMARK'}</span>
            </div>
            <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
              {data.title || 'LOAD THE STACK.'}
            </h2>
            <p style={{ marginTop: 12, fontSize: 15, color: 'rgba(244,241,234,0.72)', maxWidth: 520 }}>
              {data.sub ||
                'Scroll or click any plate pair below to load engineering domains onto the bar and watch the shaft flex under full production weight.'}
            </p>
          </div>

          <div className="ilb-score" style={{ textAlign: 'right' }}>
            <p className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', margin: 0 }}>
              TOTAL STACK CAPACITY
            </p>
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(56px, 7vw, 108px)',
                lineHeight: 0.88,
                color: 'var(--orange)',
                margin: '8px 0 0',
              }}
            >
              {totalKg}
              <span style={{ fontSize: '0.32em', color: 'var(--snow)', marginLeft: 10 }}>PTS</span>
            </p>
            <p className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', marginTop: 8 }}>
              {loadedCount} / {plates.length} DOMAIN PAIRS LOCKED
            </p>
          </div>
        </div>

        {/* SVG Barbell Stage */}
        <div style={{ marginTop: 24 }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            aria-label={`Engineering barbell loaded to ${totalKg} points`}
          >
            {/* Floor Rule & Shadow */}
            <rect x="0" y={FLOOR} width={W} height="2" fill="rgba(244,241,234,0.22)" />
            <ellipse
              cx={W / 2}
              cy={FLOOR}
              rx={BAR * 0.42}
              ry="10"
              fill="#000"
              opacity={0.45}
            />

            {/* Two Jack Stands */}
            {[PIVOT_L + 64, PIVOT_R - 64].map((sx) => (
              <g key={sx}>
                <path
                  d={`M ${sx - 40} ${FLOOR} L ${sx - 12} ${FLOOR - 32} L ${sx + 12} ${FLOOR - 32} L ${sx + 40} ${FLOOR} Z`}
                  fill="#262523"
                  stroke="rgba(244,241,234,0.28)"
                  strokeWidth="1.5"
                />
                <rect x={sx - 7} y={CY + 8} width={14} height={FLOOR - 32 - (CY + 8)} fill="#3b3935" />
              </g>
            ))}

            {/* Bending Knurled Shaft */}
            <path d={shaftPath} stroke="#57534d" strokeWidth={14} fill="none" />
            <path d={shaftPath} stroke="#e3dac9" strokeOpacity="0.4" strokeWidth={6} fill="none" />

            {/* Left & Right Sleeves + Plates */}
            {[-1, 1].map((side) => (
              <g
                key={side}
                transform={`translate(0 ${-lift})${side > 0 ? ` translate(${W} 0) scale(-1 1)` : ''}`}
              >
                <rect x={X0} y={CY - 10} width={SLEEVE} height={20} fill="#8b867e" />
                <rect x={PIVOT_L - FLANGE} y={CY - 24} width={FLANGE} height={48} rx={3} fill="#b5afa4" />

                {plates.map((p, i) => {
                  const isLoaded = i < loadedCount;
                  const offset = isLoaded ? 0 : -(seats[i] + 120);
                  const cx = seats[i];
                  return (
                    <g
                      key={p.label}
                      transform={`translate(${offset} 0)`}
                      style={{
                        opacity: isLoaded ? 1 : 0,
                        transition: 'transform 0.45s cubic-bezier(.22,1,.36,1), opacity 0.3s ease',
                      }}
                    >
                      <rect
                        x={cx - p.thick / 2}
                        y={CY - p.dia / 2}
                        width={p.thick}
                        height={p.dia}
                        rx={5}
                        fill={p.color}
                        stroke="#141413"
                        strokeWidth="2"
                      />
                      <rect
                        x={cx - p.thick / 2 + 3}
                        y={CY - p.dia / 2 + 8}
                        width={4}
                        height={p.dia - 16}
                        fill="rgba(255,255,255,0.28)"
                      />
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        </div>

        {/* Interactive Plate Legend Strip */}
        <div
          className="ilb-legend"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${plates.length + 1}, minmax(140px, 1fr))`,
            borderTop: '1px solid rgba(244,241,234,0.2)',
            borderBottom: '1px solid rgba(244,241,234,0.2)',
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              padding: '18px 16px',
              borderRight: '1px solid rgba(244,241,234,0.16)',
            }}
          >
            <span className="t-mono" style={{ color: 'rgba(244,241,234,0.5)', fontSize: 10 }}>
              CORE SHAFT
            </span>
            <strong
              style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                marginTop: 4,
              }}
            >
              {baseKg} PTS BASE
            </strong>
          </div>

          {plates.map((p, i) => {
            const on = i < loadedCount;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => setLoadedCount(i + 1)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '18px 16px',
                  background: on ? 'rgba(244,241,234,0.04)' : 'transparent',
                  borderRight:
                    i < plates.length - 1 ? '1px solid rgba(244,241,234,0.16)' : 'none',
                  opacity: on ? 1 : 0.4,
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: 'var(--snow)',
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 40,
                    background: p.color,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.6)' }}>
                    {p.label}
                  </span>
                  <strong
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: 16,
                      marginTop: 3,
                    }}
                  >
                    +{p.kg * 2} PTS
                  </strong>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
