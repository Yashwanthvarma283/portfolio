import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/kerbMotion';

const DOTS_TOTAL = 12;

/**
 * Ported from day-18-cairnline/site/components/DepartureBoard.tsx
 * Print-out line-by-line ledger with sliding category filter pill, dot-matrix readiness gauge,
 * and direct GitHub / Live Demo / Hold triggers.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function CairnDepartureBoard({ data }) {
  const rootRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [heldRows, setHeldRows] = useState({});

  const filters = data?.filters || ['ALL', 'AI / ML', 'FULL-STACK', 'IOT / SEC'];
  const rows = data?.rows || [];

  useEffect(() => {
    const sec = rootRef.current;
    if (!sec || prefersReducedMotion()) return;
    const rowEls = Array.from(sec.querySelectorAll('.cairn-trow-item'));
    if (!rowEls.length) return;

    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top 72%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          rowEls,
          { clipPath: 'inset(0 0 100% 0)', y: -14, opacity: 0 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.1,
            ease: 'power2.out',
          }
        );
      },
    });

    return () => st.kill();
  }, [rows.length]);

  if (!data) return null;

  const toggleHold = (id) => {
    setHeldRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id={data.id || 'departures'}
      ref={rootRef}
      style={{
        background: 'var(--ink)',
        color: 'var(--snow)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid rgba(244,241,234,0.12)',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        {/* Header + Filter Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            marginBottom: 40,
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'rgba(244,241,234,0.6)', marginBottom: 14 }}>
              <span className="dot" style={{ background: 'var(--orange)' }} />
              <span>{data.eyebrow || 'DAY 18 · CAIRNLINE DEPLOYMENT LEDGER'}</span>
            </div>
            <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
              {data.heading || 'LIVE DEPLOYMENTS & REPOS'}
            </h2>
          </div>

          {/* Sliding Filter Pill Bar */}
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(244,241,234,0.06)',
              border: '1px solid rgba(244,241,234,0.18)',
              padding: 4,
              gap: 4,
              flexWrap: 'wrap',
            }}
          >
            {filters.map((f) => {
              const on = activeFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFilter(f)}
                  className="t-mono"
                  style={{
                    padding: '9px 16px',
                    background: on ? 'var(--orange)' : 'transparent',
                    color: on ? 'var(--ink)' : 'var(--snow)',
                    fontWeight: 700,
                    transition: 'all 0.25s ease',
                    cursor: 'pointer',
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table Header */}
        <div
          className="t-mono cairn-table-head"
          style={{
            display: 'grid',
            gridTemplateColumns: '110px 1.5fr 1.2fr 120px 190px 210px',
            gap: 16,
            padding: '14px 20px',
            borderTop: '1px solid rgba(244,241,234,0.2)',
            borderBottom: '1px solid rgba(244,241,234,0.2)',
            color: 'rgba(244,241,234,0.55)',
            fontSize: 11,
          }}
        >
          <span>CODE / YEAR</span>
          <span>PROJECT / ARCHITECTURE</span>
          <span>CORE TECH STACK</span>
          <span>STATUS</span>
          <span>PRODUCTION SCORE</span>
          <span style={{ textAlign: 'right' }}>DISPATCH LINKS</span>
        </div>

        {/* Print-out Rows */}
        <div>
          {rows.map((r, i) => {
            const dim = activeFilter !== 'ALL' && r.cat !== activeFilter;
            const filledDots = r.dots || 11;
            const isHeld = !!heldRows[r.code || i];

            return (
              <div
                key={r.code + r.title}
                className="cairn-trow-item"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 1.5fr 1.2fr 120px 190px 210px',
                  gap: 16,
                  alignItems: 'center',
                  padding: '22px 20px',
                  borderBottom: '1px solid rgba(244,241,234,0.12)',
                  background: i % 2 === 0 ? 'rgba(244,241,234,0.02)' : 'transparent',
                  opacity: dim ? 0.22 : 1,
                  transition: 'opacity 0.3s ease, background 0.25s ease',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 16,
                      color: 'var(--orange)',
                    }}
                  >
                    {r.code}
                  </div>
                  <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,241,234,0.5)', marginTop: 4 }}>
                    {r.year || '2025'} · {r.cat}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 18,
                      color: 'var(--snow)',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {r.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(244,241,234,0.68)', marginTop: 4 }}>
                    {r.sub}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(r.stack || []).map((s) => (
                    <span
                      key={s}
                      className="t-mono"
                      style={{
                        fontSize: 10,
                        padding: '4px 8px',
                        background: 'rgba(244,241,234,0.07)',
                        border: '1px solid rgba(244,241,234,0.16)',
                        color: 'var(--snow)',
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div>
                  <span
                    className="t-mono"
                    style={{
                      fontSize: 11,
                      padding: '5px 10px',
                      background: r.live ? 'rgba(221,90,43,0.18)' : 'rgba(244,241,234,0.08)',
                      color: r.live ? 'var(--orange)' : 'var(--snow)',
                      border: `1px solid ${r.live ? 'var(--orange)' : 'rgba(244,241,234,0.2)'}`,
                    }}
                  >
                    {r.status || (r.live ? 'LIVE PROD' : 'VERIFIED')}
                  </span>
                </div>

                {/* Dot-matrix gauge from Cairnline */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ display: 'inline-flex', gap: 4 }}>
                    {Array.from({ length: DOTS_TOTAL }, (_, k) => (
                      <i
                        key={k}
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          display: 'inline-block',
                          background: k < filledDots ? 'var(--orange)' : 'rgba(244,241,234,0.18)',
                        }}
                      />
                    ))}
                  </span>
                  <span className="t-mono" style={{ fontSize: 11, color: 'rgba(244,241,234,0.75)' }}>
                    {r.metric || `${filledDots}/${DOTS_TOTAL}`}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="cairn-trow-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                  {r.github && (
                    <a
                      href={r.github}
                      target="_blank"
                      rel="noreferrer"
                      className="t-mono"
                      data-cursor="REPO"
                      style={{
                        padding: '8px 12px',
                        border: '1px solid rgba(244,241,234,0.28)',
                        color: 'var(--snow)',
                        fontSize: 11,
                      }}
                    >
                      GITHUB ↗
                    </a>
                  )}
                  {r.live ? (
                    <a
                      href={r.live}
                      target="_blank"
                      rel="noreferrer"
                      className="t-mono"
                      data-cursor="DEMO"
                      style={{
                        padding: '8px 12px',
                        background: 'var(--orange)',
                        color: 'var(--ink)',
                        fontWeight: 700,
                        fontSize: 11,
                      }}
                    >
                      LIVE DEMO ↗
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleHold(r.code || i)}
                      className="t-mono"
                      style={{
                        padding: '8px 12px',
                        background: isHeld ? 'var(--snow)' : 'rgba(244,241,234,0.1)',
                        color: isHeld ? 'var(--ink)' : 'var(--snow)',
                        fontWeight: 700,
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      {isHeld ? 'SHORTLISTED ✓' : 'SHORTLIST +'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="t-mono"
          style={{
            marginTop: 22,
            color: 'rgba(244,241,234,0.5)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <span>{data.footnote || 'ALL REPOSITORIES PUBLICLY AUDITABLE ON GITHUB · CLICK ANY FILTER TO ISOLATE DOMAIN'}</span>
          <span>SHORTLISTED: {Object.values(heldRows).filter(Boolean).length} PROJECTS</span>
        </div>
      </div>
    </section>
  );
}
