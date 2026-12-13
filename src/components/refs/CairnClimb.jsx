import React, { useState } from 'react';

/**
 * Ported from day-18-cairnline/site/components/TheClimb.tsx
 * "Scroll Down, Climb Up" Career & Academic Ascent with live Altitude/CGPA HUD
 * and interactive camp stations along the climb rope.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function CairnClimb({ data }) {
  const camps = data?.camps || [
    {
      name: 'BASE CAMP · SSC FOUNDATION',
      alt: '1,200 M',
      day: '2020',
      temp: '98% SCORE',
      org: 'Bhashyam High School · Guntur',
      note: 'Built strong mathematical and analytical foundations with 98% distinction.',
    },
    {
      name: 'CAMP II · INTERMEDIATE MPC',
      alt: '2,450 M',
      day: '2022',
      temp: '86.6% SCORE',
      org: 'Bhashyam Jr. College · Guntur',
      note: 'Intensive Mathematics, Physics, and Chemistry specialization preparing for CS engineering.',
    },
    {
      name: 'CAMP III · WEB DEV LEAD',
      alt: '3,600 M',
      day: '2023–2024',
      temp: '15+ SITES',
      org: 'Conspulse & Coding Brigade BVRIT',
      note: 'Led frontend & backend delivery for 15+ client applications and mentored junior engineers.',
    },
    {
      name: 'CAMP IV · AI ENGINEER INTERN',
      alt: '4,520 M',
      day: '2025',
      temp: 'PROD RAG',
      org: 'Miracle Software Systems · Vizag',
      note: 'Engineered enterprise LLM & RAG microservices, reducing ticket resolution latency across teams.',
    },
    {
      name: 'SUMMIT · B.E. COMPUTER SCIENCE',
      alt: '5,364 M',
      day: '2022–2026',
      temp: '8.37 CGPA',
      org: 'B V Raju Institute of Technology (BVRIT)',
      note: 'Graduating Computer Science Engineer with 6+ production AI/Full-Stack systems & hackathons.',
    },
  ];

  const [activeIdx, setActiveIdx] = useState(camps.length - 1);
  const current = camps[activeIdx] || camps[0];

  if (!data) return null;

  return (
    <section
      id={data.id || 'climb'}
      style={{
        background: 'var(--ink)',
        color: 'var(--snow)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid rgba(244,241,234,0.12)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            marginBottom: 48,
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'rgba(244,241,234,0.65)', marginBottom: 12 }}>
              <span className="dot" style={{ background: 'var(--orange)' }} />
              <span>{data.eyebrow || 'DAY 18 · CAIRNLINE ASCENT TELEMETRY'}</span>
            </div>
            <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
              {data.heading || 'THE CLIMB · 2020 → 2026'}
            </h2>
          </div>
          <p className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', margin: 0 }}>
            CLICK ANY ELEVATION CAMP TO INSPECT MILESTONE TELEMETRY
          </p>
        </div>

        <div
          className="cairn-climb-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
            gap: 40,
            alignItems: 'start',
          }}
        >
          {/* Left: Vertical Rope & Camp Stations */}
          <div
            className="cairn-climb-rope"
            style={{
              position: 'relative',
              paddingLeft: 36,
              borderLeft: '2px dashed rgba(221,90,43,0.55)',
              display: 'grid',
              gap: 20,
            }}
          >
            {camps.map((c, i) => {
              const on = i === activeIdx;
              return (
                <div
                  key={c.name}
                  onClick={() => setActiveIdx(i)}
                  data-cursor="ASCEND"
                  style={{
                    position: 'relative',
                    padding: '22px 24px',
                    background: on ? 'var(--orange)' : 'rgba(244,241,234,0.04)',
                    color: on ? 'var(--ink)' : 'var(--snow)',
                    border: `1px solid ${on ? 'var(--snow)' : 'rgba(244,241,234,0.16)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {/* Rope Knot Pin */}
                  <span
                    className="cairn-climb-knot"
                    style={{
                      position: 'absolute',
                      left: -45,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: on ? 'var(--orange)' : 'var(--ink)',
                      border: '3px solid var(--snow)',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <span className="t-mono" style={{ fontWeight: 700, fontSize: 11 }}>
                      {c.day} · {c.alt}
                    </span>
                    <span
                      className="t-mono"
                      style={{
                        padding: '3px 8px',
                        background: on ? 'var(--ink)' : 'rgba(221,90,43,0.2)',
                        color: on ? 'var(--snow)' : 'var(--orange)',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {c.temp}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 17,
                      marginTop: 8,
                    }}
                  >
                    {c.name}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      marginTop: 4,
                      opacity: on ? 0.9 : 0.65,
                    }}
                  >
                    {c.org}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Cairnline Altitude HUD + Ridge Topographic SVG */}
          <div
            className="cairn-climb-hud"
            style={{
              background: 'rgba(244,241,234,0.04)',
              border: '1px solid rgba(244,241,234,0.18)',
              padding: 'clamp(28px, 3.6vw, 44px)',
              position: 'sticky',
              top: 96,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="t-mono" style={{ color: 'var(--orange)', fontWeight: 700 }}>
                ACTIVE SUMMIT TELEMETRY
              </span>
              <span className="t-mono" style={{ color: 'rgba(244,241,234,0.55)' }}>
                STATION 0{activeIdx + 1} / 0{camps.length}
              </span>
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(24px, 2.8vw, 36px)',
                lineHeight: 1.05,
                marginTop: 16,
                marginBottom: 10,
                color: 'var(--snow)',
              }}
            >
              {current.name}
            </h3>
            <p className="t-mono" style={{ color: 'var(--orange)', marginBottom: 16 }}>
              {current.org}
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: 'rgba(244,241,234,0.82)' }}>
              {current.note}
            </p>

            {/* Topographic Elevation Contour SVG */}
            <svg
              viewBox="0 0 560 150"
              style={{
                width: '100%',
                height: 130,
                marginTop: 24,
                background: 'rgba(20,20,19,0.65)',
                border: '1px solid rgba(244,241,234,0.14)',
              }}
            >
              <path
                d="M 0 130 L 90 108 L 190 86 L 310 64 L 430 38 L 540 18 L 560 130 Z"
                fill="rgba(221,90,43,0.18)"
              />
              <path
                d="M 0 130 L 90 108 L 190 86 L 310 64 L 430 38 L 540 18"
                fill="none"
                stroke="var(--orange)"
                strokeWidth="3"
              />
              {camps.map((c, idx) => {
                const cx = 40 + (idx / Math.max(1, camps.length - 1)) * 480;
                const cy = 120 - (idx / Math.max(1, camps.length - 1)) * 96;
                return (
                  <g key={c.name} onClick={() => setActiveIdx(idx)} style={{ cursor: 'pointer' }}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={idx === activeIdx ? 8 : 5}
                      fill={idx === activeIdx ? 'var(--orange)' : 'var(--snow)'}
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>

            {/* HUD Grid */}
            <div
              className="cairn-climb-metrics"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 14,
                marginTop: 24,
                paddingTop: 20,
                borderTop: '1px solid rgba(244,241,234,0.16)',
              }}
            >
              <div>
                <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                  ELEVATION
                </span>
                <strong
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: 20,
                    marginTop: 4,
                    color: 'var(--snow)',
                  }}
                >
                  {current.alt}
                </strong>
              </div>
              <div>
                <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                  TIMELINE
                </span>
                <strong
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: 20,
                    marginTop: 4,
                    color: 'var(--orange)',
                  }}
                >
                  {current.day}
                </strong>
              </div>
              <div>
                <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)' }}>
                  BENCHMARK
                </span>
                <strong
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: 20,
                    marginTop: 4,
                    color: 'var(--snow)',
                  }}
                >
                  {current.temp}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
