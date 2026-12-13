import React, { useEffect, useRef, useState } from 'react';
import { pad2, prefersReducedMotion } from '../../lib/kerbMotion';
import { makeCutoutSvg } from '../../lib/kerbVisuals';

const GROW_BIG = 1.65;
const CERT_H = 310;
const SMALL_SCALE = 195 / CERT_H;
const AUTO_MS = 2600;
const EASE = 'cubic-bezier(.65,0,.35,1)';
const TONES = ['ink', 'ember', 'navy', 'teal', 'khaki'];

/**
 * Ported from day-1-watch-brand/site/components/CollectionCase.tsx
 * Interactive Expanding Certificate Case Row:
 * One certificate expands wide at a time while its floating 4:5 studio credential
 * plate lifts and scales above the top card edge. Filterable by domain.
 * Styled strictly in Day-20 Kerbcode colours & fonts.
 */
export default function WatchCertificateCase({ data }) {
  const allItems = data?.items || [];
  const filters = data?.filters || ['ALL'];
  const [filter, setFilter] = useState(filters[0] || 'ALL');
  const [active, setActive] = useState(0);
  const [wide, setWide] = useState(false);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const rowRef = useRef(null);

  const items =
    filter === 'ALL'
      ? allItems
      : allItems.filter((c) => (c.category || '').toUpperCase() === filter);

  useEffect(() => {
    setActive(0);
  }, [filter]);

  useEffect(() => {
    setStill(prefersReducedMotion());
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => setWide(mq.matches);
    onMq();
    mq.addEventListener('change', onMq);

    const el = rowRef.current;
    let io;
    if (el) {
      io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
        threshold: 0.25,
      });
      io.observe(el);
    }

    return () => {
      mq.removeEventListener('change', onMq);
      if (io) io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (still || !wide || !visible || hovering || items.length <= 1) return undefined;
    const t = setInterval(() => {
      setActive((n) => (n + 1) % items.length);
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [still, wide, visible, hovering, items.length]);

  if (!data || !allItems.length) return null;

  const motion = still ? 'none' : `0.7s ${EASE}`;

  return (
    <section
      id={data.id || 'certificates'}
      data-nav="light"
      style={{
        background: '#E8DFD0',
        color: '#0E0F11',
        padding: 'clamp(84px, 9vw, 136px) var(--pad)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        {/* Header + Filter Pills */}
        <div
          data-reveal
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            paddingBottom: 28,
            borderBottom: '1px solid rgba(14,15,17,0.22)',
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              <span className="dot" />
              <span>{data.eyebrow || 'VERIFIED ACCREDITATIONS · CERTIFICATES'}</span>
            </div>
            <h2 className="h-lg" style={{ margin: 0 }}>
              {data.heading || 'CERTIFICATES.'}
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {filters.map((f) => {
              const on = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className="t-mono"
                  style={{
                    padding: '9px 16px',
                    borderRadius: 99,
                    border: `1.5px solid ${on ? '#0E0F11' : 'rgba(14,15,17,0.28)'}`,
                    background: on ? '#0E0F11' : 'transparent',
                    color: on ? '#F6F6F4' : '#0E0F11',
                    fontSize: 11,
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

        {/* Expanding Accordion Row (CollectionCase signature) */}
        <div
          ref={rowRef}
          onMouseEnter={() => wide && !still && setHovering(true)}
          onMouseLeave={() => wide && !still && setHovering(false)}
          style={{
            marginTop: wide ? 176 : 112,
            display: wide ? 'flex' : 'grid',
            gridTemplateColumns: wide ? undefined : 'repeat(auto-fit, minmax(260px, 1fr))',
            alignItems: 'stretch',
            gap: wide ? 18 : '108px 20px',
          }}
        >
          {items.map((cert, i) => {
            const big = wide ? active === i : i === active;
            const padTop = wide ? 168 : 158;
            const scale = wide ? (big ? 1 : SMALL_SCALE) : (big ? 0.72 : 0.62);
            const plateSrc =
              cert.image ||
              makeCutoutSvg(
                {
                  index: cert.year || pad2(i + 1),
                  title: cert.shortTitle || cert.title,
                  subtitle: cert.category || 'CERTIFICATION',
                  badge: cert.issuer,
                  tags: cert.skills || [cert.issuer, cert.year, 'VERIFIED'],
                  detail: cert.title,
                  tone: TONES[i % TONES.length],
                  stamp: cert.type || 'CERTIFIED',
                },
                'front'
              );

            return (
              <div
                key={cert.id || cert.title}
                onMouseEnter={() => wide && !still && setActive(i)}
                onClick={() => setActive(i)}
                data-cursor="Inspect"
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  minWidth: 0,
                  background: '#F6F6F4',
                  border: big ? '2px solid #0E0F11' : '1px solid rgba(14,15,17,0.2)',
                  padding: `${padTop}px 22px 24px`,
                  flex: wide ? `${big ? GROW_BIG : 1} 1 0%` : undefined,
                  boxShadow: big
                    ? '0 30px 60px -34px rgba(14,15,17,0.38)'
                    : '0 8px 20px -12px rgba(14,15,17,0.12)',
                  transition: `flex-grow ${motion}, box-shadow ${motion}, border-color 0.3s ease`,
                  cursor: 'pointer',
                }}
              >
                {/* Pop-Out Certificate Plate (breaks above the card top edge) */}
                <img
                  src={plateSrc}
                  alt={cert.title}
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    height: CERT_H,
                    width: 'auto',
                    maxWidth: 'none',
                    top: padTop - 22 - CERT_H,
                    objectFit: 'contain',
                    pointerEvents: 'none',
                    transformOrigin: '50% 100%',
                    transform: `translateX(-50%) translateY(${big && wide ? -14 : 0}px) scale(${scale})`,
                    filter: big
                      ? 'drop-shadow(0 24px 24px rgba(14,15,17,0.34))'
                      : 'drop-shadow(0 12px 14px rgba(14,15,17,0.18))',
                    transition: `transform ${motion}, filter ${motion}`,
                  }}
                />

                {/* Ref & Verified Tag */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <span className="t-mono" style={{ color: 'rgba(14,15,17,0.55)', fontSize: 11 }}>
                    CERT · {pad2(i + 1)}
                  </span>
                  <span
                    className="t-mono"
                    style={{
                      color: '#EC6A2C',
                      fontSize: 11,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cert.type || 'VERIFIED'}
                  </span>
                </div>

                {/* Title */}
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: big ? 'clamp(20px, 2vw, 28px)' : 'clamp(16px, 1.4vw, 20px)',
                    lineHeight: 1.15,
                    marginTop: 12,
                    marginBottom: 0,
                    color: '#0E0F11',
                    textTransform: 'uppercase',
                    transition: `font-size ${motion}`,
                  }}
                >
                  {cert.shortTitle || cert.title}
                </h3>

                {/* Issuer & Full Credential Name */}
                <p
                  style={{
                    marginTop: 8,
                    marginBottom: 0,
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0E3A4C',
                  }}
                >
                  {cert.issuer}
                </p>
                <p
                  style={{
                    marginTop: 6,
                    marginBottom: 0,
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: 'rgba(14,15,17,0.68)',
                    display: '-webkit-box',
                    WebkitLineClamp: big ? 3 : 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {cert.title}
                </p>

                {/* Skill Chips (expanded state) */}
                {big && Array.isArray(cert.skills) && cert.skills.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                    {cert.skills.slice(0, 3).map((sk) => (
                      <span
                        key={sk}
                        className="t-mono"
                        style={{
                          padding: '4px 9px',
                          background: '#E8DFD0',
                          color: '#0E0F11',
                          fontSize: 10,
                          borderRadius: 99,
                        }}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom Action Footer */}
                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 20,
                    borderTop: '1px solid rgba(14,15,17,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 14,
                      color: '#0E0F11',
                    }}
                  >
                    {cert.year}
                  </span>
                  <a
                    href={cert.link || 'https://linkedin.com/in/yashwanthvarmaracharla'}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="t-mono"
                    style={{
                      color: big ? '#EC6A2C' : '#0E0F11',
                      fontSize: 11,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Verify ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
