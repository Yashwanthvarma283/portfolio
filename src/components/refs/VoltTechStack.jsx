import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/kerbMotion';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

/**
 * Ported from day-2-volt/site/components/TechStack.tsx
 * Sticky Slanted Stacking Cards: Each card sticks under the nav and the next one slides over it
 * at a -2.5deg slant and straightens to 0deg, while the card underneath scales to 0.95 and dims.
 * Restyled strictly in day-20-kerbcode colours & typography (Krona One + Inter Tight).
 */
export default function VoltTechStack({ data }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !listRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.volt-tech-card', listRef.current);
      cards.forEach((card, k) => {
        const holder = card.parentElement;
        if (k > 0) {
          gsap.fromTo(
            card,
            { rotate: -2.5 },
            {
              rotate: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: holder,
                start: 'top bottom',
                end: 'top 42%',
                scrub: true,
              },
            }
          );
        }
        const next = cards[k + 1]?.parentElement;
        if (next) {
          const st = {
            trigger: next,
            start: 'top 65%',
            end: 'top 22%',
            scrub: true,
          };
          gsap.to(card, { scale: 0.95, ease: 'none', scrollTrigger: st });
          const dim = card.querySelector('.volt-tech-dim');
          if (dim) {
            gsap.to(dim, { opacity: 0.32, ease: 'none', scrollTrigger: st });
          }
        }
      });
    }, listRef);

    return () => ctx.revert();
  }, [data]);

  if (!data) return null;

  return (
    <section
      id={data.id || 'volt-stack'}
      style={{
        background: data.bg || 'var(--khaki)',
        color: 'var(--ink)',
        padding: 'clamp(72px, 9vw, 128px) var(--pad)',
        position: 'relative',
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
            marginBottom: 'clamp(40px, 5vw, 68px)',
            paddingBottom: 24,
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              <span className="dot" />
              <span>{data.eyebrow || 'DAY 02 · VOLT STACKING DECK'}</span>
            </div>
            <h2 className="h-lg" style={{ margin: 0 }}>
              {data.heading || 'STACKED ARCHITECTURE.'}
            </h2>
          </div>
          <span className="t-mono" style={{ color: 'var(--muted)' }}>
            {data.sublabel || 'SCROLL TO STACK · SLANTED −2.5° → 0°'}
          </span>
        </div>

        <div ref={listRef}>
          {(data.cards || []).map((c, k) => {
            const imgSrc =
              c.image ||
              makeArchitectureSvg({
                code: c.n || `0${k + 1}`,
                title: c.name,
                subtitle: c.part || c.category,
                nodes: c.tech || ['REACT', 'FASTAPI', 'DOCKER', 'AI'],
                metrics: [
                  { k: 'METRIC', v: `${c.stat}${c.suffix || ''}` },
                  { k: 'LAYER', v: c.part || 'PRODUCTION' },
                ],
                variant: k,
              });

            return (
              <div
                key={c.n || k}
                className="volt-stack-holder"
                style={{
                  position: 'sticky',
                  top: `calc(78px + ${k * 18}px)`,
                  marginBottom: k === data.cards.length - 1 ? 0 : '6vh',
                }}
              >
                <article
                  className="volt-tech-card"
                  style={{
                    position: 'relative',
                    minHeight: 'min(72svh, 580px)',
                    transformOrigin: 'top center',
                    background: 'var(--ink)',
                    color: 'var(--snow)',
                    border: '1px solid rgba(244,241,234,0.16)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
                    overflow: 'hidden',
                    boxShadow: '0 28px 60px rgba(20,20,19,0.28)',
                    willChange: 'transform',
                  }}
                >
                  {/* Left Visual Schematic Plate */}
                  <div
                    className="volt-tech-media"
                    style={{
                      position: 'relative',
                      minHeight: 300,
                      background: '#1c1d1a',
                      borderRight: '1px solid rgba(244,241,234,0.12)',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={imgSrc}
                      alt={c.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <span
                      className="t-mono"
                      style={{
                        position: 'absolute',
                        top: 20,
                        left: 20,
                        background: 'var(--orange)',
                        color: 'var(--ink)',
                        padding: '6px 12px',
                        fontWeight: 700,
                      }}
                    >
                      {c.part || 'SYSTEM LAYER'}
                    </span>
                    {c.tech && c.tech.length > 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 18,
                          left: 20,
                          right: 20,
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 6,
                        }}
                      >
                        {c.tech.map((t) => (
                          <span
                            key={t}
                            className="t-mono"
                            style={{
                              background: 'rgba(20,20,19,0.86)',
                              color: 'var(--snow)',
                              border: '1px solid rgba(244,241,234,0.22)',
                              padding: '4px 9px',
                              fontSize: 10,
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Engineering Breakdown + Giant Figure */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: 'clamp(28px, 3.6vw, 48px)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <p className="t-mono" style={{ color: 'rgba(244,241,234,0.6)', margin: 0 }}>
                          <span style={{ color: 'var(--orange)', fontWeight: 700 }}>{c.n}</span> / 0
                          {data.cards.length}
                        </p>
                        <div style={{ display: 'flex', gap: 10 }}>
                          {c.github && (
                            <a
                              href={c.github}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="SOURCE"
                              className="t-mono"
                              style={{
                                padding: '6px 12px',
                                border: '1px solid rgba(244,241,234,0.28)',
                                color: 'var(--snow)',
                                fontSize: 11,
                              }}
                            >
                              GITHUB REPO ↗
                            </a>
                          )}
                          {c.demo && (
                            <a
                              href={c.demo}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="LAUNCH"
                              className="t-mono"
                              style={{
                                padding: '6px 12px',
                                background: 'var(--orange)',
                                color: 'var(--ink)',
                                fontWeight: 700,
                                fontSize: 11,
                              }}
                            >
                              LIVE DEMO ↗
                            </a>
                          )}
                        </div>
                      </div>

                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(26px, 3.2vw, 46px)',
                          lineHeight: 0.98,
                          letterSpacing: '-0.03em',
                          textTransform: 'uppercase',
                          marginTop: 18,
                          marginBottom: 14,
                        }}
                      >
                        {c.name}
                      </h3>
                      <p
                        style={{
                          fontSize: 15,
                          lineHeight: 1.55,
                          color: 'rgba(244,241,234,0.78)',
                          maxWidth: 460,
                          margin: 0,
                        }}
                      >
                        {c.text}
                      </p>
                    </div>

                    <div
                      style={{
                        borderTop: '1px solid rgba(244,241,234,0.16)',
                        paddingTop: 22,
                        marginTop: 24,
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 16,
                      }}
                    >
                      <div>
                        <p
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'clamp(42px, 4.8vw, 76px)',
                            lineHeight: 0.9,
                            color: 'var(--orange)',
                            margin: 0,
                          }}
                        >
                          {c.stat}
                          {c.suffix || ''}
                        </p>
                        <p
                          className="t-mono"
                          style={{ color: 'rgba(244,241,234,0.6)', marginTop: 8 }}
                        >
                          {c.label}
                        </p>
                      </div>
                      {c.badge && (
                        <span
                          className="t-mono"
                          style={{
                            padding: '6px 12px',
                            border: '1px solid var(--orange)',
                            color: 'var(--orange)',
                          }}
                        >
                          {c.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="volt-tech-dim"
                    style={{
                      pointerEvents: 'none',
                      position: 'absolute',
                      inset: 0,
                      background: '#000',
                      opacity: 0,
                    }}
                  />
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
