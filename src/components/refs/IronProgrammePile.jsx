import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/kerbMotion';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

/**
 * Ported from triozen-tech-day-11-iron-temple-/site/components/ProgrammePile.tsx
 * 3D Perspective Pinned Card Pile: Each card slides up over the previous one; covered cards
 * tilt back (rotateX -10deg) and sink in Z (-70px) like steel plates stacked in a rack.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function IronProgrammePile({ data }) {
  const tallRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const el = tallRef.current;
    const sg = stageRef.current;
    if (!el || !sg) return;
    const cards = Array.from(sg.querySelectorAll('[data-iron-pile]'));
    const n = cards.length;
    if (!n) return;

    const set = (p) => {
      cards.forEach((c, i) => {
        const over = gsap.utils.clamp(0, n - 1 - i, p * (n - 1) - i);
        const y = gsap.utils.clamp(0, 1, i - p * (n - 1)) * 112;
        const tilt = Math.min(1, over);
        c.style.transform = `translateY(calc(${y.toFixed(2)}% - ${(over * 22).toFixed(1)}px)) translateZ(${(-over * 70).toFixed(1)}px) rotateX(${(-10 * tilt).toFixed(2)}deg)`;
        c.style.filter = `brightness(${(1 - over * 0.22).toFixed(3)})`;
      });
    };

    if (prefersReducedMotion()) {
      set(1);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => set(s.progress),
        onRefresh: (s) => set(s.progress),
      });
      set(st.progress);
      return () => st.kill();
    });
    mm.add('(max-width: 899px)', () => {
      cards.forEach((c) => {
        c.style.transform = '';
        c.style.filter = '';
      });
    });
    return () => mm.revert();
  }, [data]);

  if (!data || !data.items) return null;

  return (
    <section
      id={data.id || 'programme-pile'}
      style={{
        position: 'relative',
        zIndex: 2,
        background: 'var(--studio)',
        color: 'var(--ink)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div
        ref={tallRef}
        className="iron-pile-tall"
        style={{
          position: 'relative',
          height: `calc(100svh + ${Math.max(150, data.items.length * 60)}vh)`,
        }}
      >
        <div
          className="iron-pile-sticky"
          style={{
            position: 'sticky',
            top: 0,
            height: '100svh',
            display: 'flex',
            flexDirection: 'column',
            padding: '88px var(--pad) 36px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              maxWidth: 1240,
              width: '100%',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingBottom: 18,
              borderBottom: '2px solid var(--ink)',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                <span className="dot" />
                <span>{data.eyebrow || 'DAY 11 · IRON TEMPLE 3D PERSPECTIVE PILE'}</span>
              </div>
              <h2 className="h-lg" style={{ margin: 0 }}>
                {data.title || 'EXPERIENCE & LEADERSHIP PILE'}
              </h2>
            </div>
            <p className="t-mono" style={{ color: 'var(--muted)', margin: 0 }}>
              {data.tag || 'SCROLL TO STACK · 3D ROTATE-X (−10°) PILE'}
            </p>
          </div>

          <div
            ref={stageRef}
            className="iron-pile-stage"
            style={{
              position: 'relative',
              margin: '44px auto 0',
              width: '100%',
              maxWidth: 1120,
              height: 440,
              perspective: '1600px',
              perspectiveOrigin: '50% 0%',
              transformStyle: 'preserve-3d',
            }}
          >
            {data.items.map((c, k) => {
              const imgSrc =
                c.img ||
                makeArchitectureSvg({
                  code: `0${k + 1}`,
                  title: c.name,
                  subtitle: c.focus,
                  nodes: [c.weeks, c.sessions, c.focus],
                  variant: k,
                });

              return (
                <article
                  key={c.name + k}
                  data-iron-pile
                  className="iron-pile-card"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transformOrigin: 'top center',
                    zIndex: k + 1,
                    background: 'var(--ink)',
                    color: 'var(--snow)',
                    border: '2px solid rgba(244,241,234,0.22)',
                    display: 'grid',
                    gridTemplateColumns: 'minmax(280px, 480px) 1fr',
                    overflow: 'hidden',
                    boxShadow: '0 26px 56px rgba(20,20,19,0.28)',
                    willChange: 'transform',
                  }}
                >
                  <div className="iron-pile-media" style={{ position: 'relative', overflow: 'hidden', borderRight: '1px solid rgba(244,241,234,0.14)' }}>
                    <img
                      src={imgSrc}
                      alt={c.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: 'clamp(24px, 3vw, 38px)',
                    }}
                  >
                    <div>
                      <p className="t-mono" style={{ color: 'var(--orange)', margin: 0 }}>
                        RECORD {String(k + 1).padStart(2, '0')} / {String(data.items.length).padStart(2, '0')}
                      </p>
                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(22px, 2.5vw, 34px)',
                          lineHeight: 1.05,
                          marginTop: 12,
                          marginBottom: 12,
                        }}
                      >
                        {c.name}
                      </h3>
                      <p style={{ fontSize: 15, lineHeight: 1.55, color: 'rgba(244,241,234,0.78)', margin: 0 }}>
                        {c.note}
                      </p>
                    </div>

                    <dl
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 16,
                        paddingTop: 18,
                        marginTop: 18,
                        borderTop: '1px solid rgba(244,241,234,0.18)',
                      }}
                    >
                      <div>
                        <dt className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', fontSize: 10 }}>
                          TENURE / TIMELINE
                        </dt>
                        <dd
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 17,
                            margin: '6px 0 0',
                            color: 'var(--snow)',
                          }}
                        >
                          {c.weeks}
                        </dd>
                      </div>
                      <div>
                        <dt className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', fontSize: 10 }}>
                          ORGANISATION
                        </dt>
                        <dd
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 17,
                            margin: '6px 0 0',
                            color: 'var(--orange)',
                          }}
                        >
                          {c.sessions}
                        </dd>
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <dt className="t-mono" style={{ color: 'rgba(244,241,234,0.55)', fontSize: 10 }}>
                          KEY DELIVERABLES & IMPACT
                        </dt>
                        <dd
                          className="t-mono"
                          style={{
                            fontSize: 12,
                            margin: '6px 0 0',
                            color: 'var(--snow)',
                          }}
                        >
                          {c.focus}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
