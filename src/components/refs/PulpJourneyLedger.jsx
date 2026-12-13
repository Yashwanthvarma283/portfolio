import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic, pad2, prefersReducedMotion } from '../../lib/kerbMotion';

/**
 * Ported from day17-pulp-fresh/site/components/FarmLedger.tsx
 * & day-14-coral-bay/site/components/DiningIndex.tsx.
 * "My Journey from schooling to Simats" — continuous 1:1 Lenis-smooth
 * chronological ledger with a scrubbed vertical progress rail on the left
 * and a sticky archival dossier card on the right that stays in place until the last item.
 */
export default function PulpJourneyLedger({ data }) {
  const root = useRef(null);
  const listRef = useRef(null);
  const railFillRef = useRef(null);
  const rowRefs = useRef([]);
  const steps = data?.steps || [];
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (isStatic() || prefersReducedMotion() || !root.current || !steps.length) return undefined;

    const triggers = [];

    // Continuous 1:1 scrubbed progress bar along the ledger rail
    if (listRef.current && railFillRef.current) {
      const fillTween = gsap.fromTo(
        railFillRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 55%',
            end: 'bottom 55%',
            scrub: true,
          },
        }
      );
      if (fillTween.scrollTrigger) triggers.push(fillTween.scrollTrigger);
    }

    // Smooth focus band trigger per row
    const rows = Array.from(root.current.querySelectorAll('[data-journey-row]'));
    rows.forEach((row, idx) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: row,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActive(idx),
          onEnterBack: () => setActive(idx),
        })
      );
    });

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((st) => st.kill());
    };
  }, [steps.length]);

  const focusRow = (idx) => {
    setActive(idx);
    const el = rowRefs.current[idx];
    if (!el || typeof window === 'undefined') return;
    if (window.lenis) {
      window.lenis.scrollTo(el, {
        offset: -Math.round(window.innerHeight * 0.28),
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (!data || !steps.length) return null;

  const current = steps[active] || steps[0];

  return (
    <section
      ref={root}
      id={data.id || 'journey'}
      data-nav="light"
      className="pj-section"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(14,15,17,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(14,15,17,0.055) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      <div style={{ maxWidth: 1360, margin: '0 auto', position: 'relative', zIndex: 2 }}>
        {/* Header Row */}
        <div
          data-reveal
          style={{
            marginBottom: 'clamp(40px, 5vw, 64px)',
          }}
        >
          <div className="eyebrow" style={{ color: '#0E0F11', marginBottom: 14 }}>
            <span className="dot" />
            <span>{data.eyebrow || 'MY JOURNEY · SCHOOLING TO SIMATS'}</span>
          </div>
          <h2 className="h-lg" style={{ color: '#0E0F11', margin: 0, whiteSpace: 'pre-line' }}>
            {data.heading || 'FROM SCHOOLING\nTO SIMATS.'}
          </h2>
        </div>

        {/* Main 2-Column Stage: Smooth Scrollable Ruled Ledger (Left) + Sticky Archival Card (Right) */}
        <div className="pj-grid">
          {/* Left: Smooth Scrollable Chronological Ledger */}
          <ol
            ref={listRef}
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              borderTop: '1px solid rgba(14,15,17,0.22)',
              position: 'relative',
            }}
          >
            {/* Continuous scrubbed progress rail */}
            <span
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 2,
                background: 'rgba(14,15,17,0.1)',
                pointerEvents: 'none',
              }}
            />
            <span
              ref={railFillRef}
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 3,
                background: '#EC6A2C',
                transformOrigin: 'top',
                transform: 'scaleY(0)',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            />

            {steps.map((step, i) => {
              const isOn = i === active;
              return (
                <li
                  key={step.id || step.title}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  data-journey-row={i}
                  className="pj-row"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => focusRow(i)}
                  data-cursor="Inspect"
                  style={{
                    position: 'relative',
                    padding: '22px 22px 22px 28px',
                    borderBottom: '1px solid rgba(14,15,17,0.2)',
                    background: isOn ? 'rgba(246,246,244,0.78)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background 0.35s ease, padding-left 0.35s ease',
                    paddingLeft: isOn ? 36 : 26,
                  }}
                >
                  {/* Active Row Bottom Progress Hairline */}
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      bottom: -1,
                      right: 0,
                      height: 2,
                      background: '#EC6A2C',
                      transform: `scaleX(${isOn ? 1 : 0})`,
                      transformOrigin: 'left',
                      transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 16,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span
                        className="t-mono"
                        style={{
                          color: isOn ? '#EC6A2C' : '#0E3A4C',
                          fontSize: 12,
                        }}
                      >
                        {pad2(i + 1)}
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(18px, 1.8vw, 25px)',
                          lineHeight: 1.15,
                          margin: 0,
                          color: isOn ? '#0E0F11' : 'rgba(14,15,17,0.58)',
                          textTransform: 'uppercase',
                          transition: 'color 0.3s ease',
                        }}
                      >
                        {step.title}
                      </h3>
                    </div>

                    <span
                      className="t-mono"
                      style={{
                        color: isOn ? '#EC6A2C' : 'rgba(14,15,17,0.5)',
                        fontSize: 11,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {step.period}
                    </span>
                  </div>

                  <p
                    className="pj-row-summary"
                    style={{
                      margin: '12px 0 0 32px',
                      fontSize: 15,
                      lineHeight: 1.6,
                      color: isOn ? 'rgba(14,15,17,0.88)' : 'rgba(14,15,17,0.55)',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {step.institution} — {step.summary}
                  </p>

                  {isOn && (
                    <div className="pj-mobile-detail">
                      <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.65, color: 'rgba(14,15,17,0.84)' }}>
                        {step.note}
                      </p>
                      <div
                        style={{
                          marginTop: 14,
                          paddingTop: 12,
                          borderTop: '1px solid rgba(14,15,17,0.14)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {(step.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="t-mono"
                              style={{
                                padding: '4px 10px',
                                border: '1px solid rgba(14,15,17,0.22)',
                                borderRadius: 99,
                                fontSize: 10,
                                color: '#0E0F11',
                                background: '#E8DFD0',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span
                          className="t-mono"
                          style={{
                            padding: '4px 10px',
                            border: '1.5px solid #EC6A2C',
                            color: '#EC6A2C',
                            fontSize: 10,
                          }}
                        >
                          {step.stamp || step.period}
                        </span>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Right: Sticky Archival Dossier Card (stays in place smoothly through the last item) */}
          <div className="pj-sticky-wrap">
            <figure
              className="pj-sticky"
              style={{
                margin: 0,
                background: '#F6F6F4',
                border: '1.5px solid rgba(14,15,17,0.22)',
                padding: 'clamp(26px, 3vw, 38px)',
                transform: prefersReducedMotion() ? 'none' : `rotate(${active % 2 === 0 ? 0.9 : -0.7}deg)`,
                transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                boxShadow: '0 28px 54px rgba(14,15,17,0.16)',
              }}
            >
              {/* Two corner archival tapes */}
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  top: -12,
                  left: 28,
                  width: 78,
                  height: 22,
                  background: 'rgba(164,154,116,0.9)',
                  transform: 'rotate(-4deg)',
                  boxShadow: '0 4px 10px rgba(14,15,17,0.18)',
                }}
              />
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  top: -10,
                  right: 28,
                  width: 72,
                  height: 20,
                  background: 'rgba(236,106,44,0.9)',
                  transform: 'rotate(5deg)',
                  boxShadow: '0 4px 10px rgba(14,15,17,0.18)',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <span
                  className="t-mono"
                  style={{
                    display: 'inline-block',
                    padding: '5px 12px',
                    background: '#EC6A2C',
                    color: '#0E0F11',
                    fontSize: 11,
                  }}
                >
                  STEP {pad2(active + 1)} · {current.word}
                </span>

                <span
                  className="t-mono"
                  style={{
                    color: 'rgba(14,15,17,0.5)',
                    fontSize: 11,
                  }}
                >
                  {current.period}
                </span>
              </div>

              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(22px, 2.2vw, 30px)',
                  lineHeight: 1.12,
                  color: '#0E0F11',
                  margin: 0,
                  textTransform: 'uppercase',
                }}
              >
                {current.title}
              </h4>

              <p
                className="t-mono"
                style={{
                  color: '#0E3A4C',
                  fontSize: 12,
                  marginTop: 10,
                  marginBottom: 0,
                }}
              >
                {current.institution}
              </p>

              <p
                style={{
                  marginTop: 18,
                  marginBottom: 0,
                  fontSize: 15,
                  lineHeight: 1.68,
                  color: 'rgba(14,15,17,0.82)',
                }}
              >
                {current.note}
              </p>

              {/* Focus Tags & Stamp Footer */}
              <div
                style={{
                  marginTop: 26,
                  paddingTop: 20,
                  borderTop: '1px solid rgba(14,15,17,0.14)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(current.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="t-mono"
                      style={{
                        padding: '5px 12px',
                        border: '1px solid rgba(14,15,17,0.22)',
                        borderRadius: 99,
                        fontSize: 10,
                        color: '#0E0F11',
                        background: '#E8DFD0',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Archival Stamp */}
                <span
                  className="t-mono"
                  style={{
                    padding: '6px 12px',
                    border: '2px solid #EC6A2C',
                    color: '#EC6A2C',
                    fontSize: 10,
                    transform: 'rotate(-3deg)',
                  }}
                >
                  {current.stamp || current.period}
                </span>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
