import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/kerbMotion';

const FLAP_GLYPHS = 'ABCDEFGHKLMNOPRSTUVWXYZ0123456789';
const scramble = (len) =>
  Array.from({ length: len }, () =>
    Math.random() < 0.15 ? ' ' : FLAP_GLYPHS[Math.floor(Math.random() * FLAP_GLYPHS.length)]
  ).join('');

/**
 * Ported from triozen-tech-day-11-iron-temple-/site/components/FlapBoard.tsx
 * Split-Flap Timetable & Collaboration Matrix: cells flip through mechanical glyphs column-by-column
 * on scroll and when clicked, updating the right-hand serrated dispatch ticket.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function IronFlapBoard({ data }) {
  const rootRef = useRef(null);
  const days = data?.days || ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const times = data?.times || ['09:00', '14:00', '19:00', '22:00'];
  const cells = data?.cells || [];

  const [picked, setPicked] = useState(data?.defaultPick || { day: 3, time: 1 });
  const [bookedMap, setBookedMap] = useState({});

  const at = (d, t) => cells.find((c) => c[0] === d && c[1] === t);
  const currentCell = at(picked.day, picked.time) || cells[0] || [0, 0, 'AI AGENT LAB', 3, 'OPEN SOURCE / R&D', 'FASTAPI · LANGGRAPH'];
  const cellKey = `${currentCell[0]}-${currentCell[1]}`;
  const isBooked = !!bookedMap[cellKey];
  const spotsLeft = Math.max(0, (currentCell[3] || 2) - (isBooked ? 1 : 0));

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const el = rootRef.current;
    const names = Array.from(el.querySelectorAll('.iron-flap-name'));
    const real = names.map((n) => n.dataset.real || n.textContent || '');
    const flip = gsap.timeline({ paused: true });

    names.forEach((n, k) => {
      const cellEl = n.closest('[data-flap-cell]');
      const col = cellEl ? Number(cellEl.dataset.flapCell.split('-')[0]) : 0;
      const t0 = col * 0.08 + (k % 3) * 0.02;
      for (let f = 0; f < 3; f++) {
        flip.call(() => {
          n.textContent = scramble(real[k].length);
        }, [], t0 + f * 0.06);
        flip.fromTo(n, { rotationX: -80 }, { rotationX: 0, duration: 0.06, ease: 'none' }, t0 + f * 0.06);
      }
      flip.call(() => {
        n.textContent = real[k];
      }, [], t0 + 0.18);
      flip.fromTo(n, { rotationX: -80 }, { rotationX: 0, duration: 0.12, ease: 'power2.out' }, t0 + 0.18);
    });

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 74%',
      once: true,
      onEnter: () => flip.play(),
    });

    return () => {
      st.kill();
      flip.kill();
    };
  }, [data]);

  if (!data) return null;

  return (
    <section
      ref={rootRef}
      id={data.id || 'flapboard'}
      style={{
        background: 'var(--khaki)',
        color: 'var(--ink)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 20,
            paddingBottom: 24,
            marginBottom: 32,
            borderBottom: '2px solid var(--ink)',
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              <span className="dot" />
              <span>{data.eyebrow || 'DAY 11 · IRON TEMPLE SPLIT-FLAP BOARD'}</span>
            </div>
            <h2 className="h-lg" style={{ margin: 0 }}>
              {data.heading || 'COLLABORATION & SPRINT BOARD'}
            </h2>
          </div>
          <p className="t-mono" style={{ color: 'var(--muted)', margin: 0 }}>
            {data.sub || 'LIVE SPLIT-FLAP TELEMETRY · CLICK ANY SLOT TO INSPECT & LOCK'}
          </p>
        </div>

        <div
          className="iron-flap-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 340px',
            gap: 32,
            alignItems: 'start',
          }}
        >
          {/* Split-Flap Dark Board */}
          <div
            className="iron-flap-board"
            style={{
              background: 'var(--ink)',
              color: 'var(--snow)',
              padding: 16,
              overflowX: 'auto',
              boxShadow: '0 24px 48px rgba(20,20,19,0.22)',
            }}
            role="table"
            aria-label="Split-Flap Schedule Board"
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `76px repeat(${days.length}, minmax(112px, 1fr))`,
                gap: 6,
                minWidth: 840,
              }}
            >
              <span />
              {days.map((d) => (
                <span
                  key={d}
                  className="t-mono"
                  style={{
                    padding: '10px 0',
                    textAlign: 'center',
                    color: 'rgba(244,241,234,0.55)',
                  }}
                >
                  {d}
                </span>
              ))}

              {times.map((t, ti) => (
                <React.Fragment key={t}>
                  <span
                    className="t-mono"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'rgba(244,241,234,0.6)',
                      fontSize: 12,
                    }}
                  >
                    {t}
                  </span>
                  {days.map((d, di) => {
                    const c = at(di, ti);
                    const isPick = di === picked.day && ti === picked.time;
                    const cellBooked = c && bookedMap[`${di}-${ti}`];
                    return (
                      <div
                        key={d + t}
                        data-flap-cell={`${di}-${ti}`}
                        onClick={() => c && setPicked({ day: di, time: ti })}
                        data-cursor={c ? 'SELECT' : undefined}
                        style={{
                          height: 84,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          padding: '10px 12px',
                          background: isPick
                            ? 'var(--orange)'
                            : c
                            ? 'rgba(244,241,234,0.05)'
                            : 'rgba(244,241,234,0.015)',
                          color: isPick ? 'var(--ink)' : 'var(--snow)',
                          border: isPick
                            ? '1px solid var(--snow)'
                            : '1px solid rgba(244,241,234,0.1)',
                          cursor: c ? 'pointer' : 'default',
                          transition: 'all 0.2s ease',
                          position: 'relative',
                        }}
                      >
                        {c ? (
                          <>
                            <span
                              className="iron-flap-name"
                              data-real={c[2]}
                              style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 12,
                                lineHeight: 1.15,
                                letterSpacing: '-0.02em',
                                display: 'block',
                                transformOrigin: '50% 50%',
                              }}
                            >
                              {c[2]}
                            </span>
                            <span
                              className="t-mono"
                              style={{
                                marginTop: 6,
                                fontSize: 10,
                                color: isPick
                                  ? 'var(--ink)'
                                  : cellBooked
                                  ? 'var(--orange)'
                                  : 'rgba(244,241,234,0.55)',
                              }}
                            >
                              {cellBooked ? 'LOCKED ✓' : `${c[3]} SLOTS`}
                            </span>
                          </>
                        ) : (
                          <span className="t-mono" style={{ color: 'rgba(244,241,234,0.2)' }}>
                            —
                          </span>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Right-hand Dispatch / Booking Ticket */}
          <aside
            style={{
              background: 'var(--studio)',
              color: 'var(--ink)',
              padding: 28,
              border: '2px solid var(--ink)',
              boxShadow: '0 18px 36px rgba(20,20,19,0.12)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="t-mono" style={{ color: 'var(--muted)' }}>
                {data.ticketLabel || 'COLLABORATION TICKET'}
              </span>
              <span
                className="t-mono"
                style={{
                  padding: '3px 8px',
                  background: 'var(--orange)',
                  color: 'var(--ink)',
                  fontWeight: 700,
                  fontSize: 10,
                }}
              >
                IST (UTC+5:30)
              </span>
            </div>

            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 26,
                lineHeight: 1.05,
                marginTop: 14,
                marginBottom: 0,
                textTransform: 'uppercase',
              }}
            >
              {currentCell[2]}
            </p>

            <dl
              style={{
                marginTop: 22,
                paddingTop: 18,
                borderTop: '2px dashed var(--line-strong)',
                display: 'grid',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <dt className="t-mono" style={{ color: 'var(--muted)' }}>WINDOW</dt>
                <dd className="t-mono" style={{ margin: 0, fontWeight: 700, textAlign: 'right' }}>
                  {days[currentCell[0]]} · {times[currentCell[1]]}
                </dd>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <dt className="t-mono" style={{ color: 'var(--muted)' }}>TRACK</dt>
                <dd className="t-mono" style={{ margin: 0, fontWeight: 700, textAlign: 'right' }}>
                  {currentCell[4] || 'R&D / PRODUCTION'}
                </dd>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <dt className="t-mono" style={{ color: 'var(--muted)' }}>STACK</dt>
                <dd className="t-mono" style={{ margin: 0, fontWeight: 700, textAlign: 'right' }}>
                  {currentCell[5] || 'PYTHON · REACT · AI'}
                </dd>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <dt className="t-mono" style={{ color: 'var(--muted)' }}>AVAILABILITY</dt>
                <dd className="t-mono" style={{ margin: 0, color: 'var(--orange)', fontWeight: 700, textAlign: 'right' }}>
                  {spotsLeft} SLOTS OPEN
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() =>
                setBookedMap((prev) => ({
                  ...prev,
                  [cellKey]: !prev[cellKey],
                }))
              }
              className="t-mono"
              style={{
                marginTop: 24,
                width: '100%',
                padding: '15px 18px',
                background: isBooked ? 'var(--ink)' : 'var(--orange)',
                color: isBooked ? 'var(--snow)' : 'var(--ink)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
              }}
            >
              <span>{isBooked ? 'SLOT RESERVED · CLICK TO RELEASE' : 'RESERVE THIS COLLAB SLOT'}</span>
              <span>{isBooked ? '✓' : '→'}</span>
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
