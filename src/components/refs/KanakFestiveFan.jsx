import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/kerbMotion';
import { makeGarmentCutout } from '../../lib/kerbVisuals';

/**
 * Ported from day-16-kanak/site/components/FestiveFan.tsx
 * Interactive 5-Card Spread Fan Deck: Cards rest in a stack; hovering or clicking spreads them
 * into a curved fan where the hovered card scales 1.12x and lifts while neighbours step aside ±46px.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function KanakFestiveFan({ data }) {
  const [hot, setHot] = useState(null);
  const [open, setOpen] = useState(true);
  const closeTimer = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) setOpen(true);
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  if (!data || !data.cards) return null;
  const cards = data.cards.slice(0, 5);

  const enter = (i) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setHot(i);
    setOpen(true);
  };

  const leave = () => {
    setHot(null);
  };

  return (
    <section
      id={data.id || 'fan-deck'}
      style={{
        position: 'relative',
        minHeight: 880,
        overflow: 'hidden',
        background: data.bg || 'var(--ink)',
        color: 'var(--snow)',
        paddingTop: 'clamp(76px, 8vw, 112px)',
        paddingBottom: 80,
        textAlign: 'center',
        borderTop: '1px solid rgba(244,241,234,0.12)',
      }}
    >
      <div style={{ maxWidth: 980, margin: '0 auto', padding: '0 var(--pad)', position: 'relative', zIndex: 2 }}>
        <div
          className="eyebrow"
          style={{ justifyContent: 'center', color: 'rgba(244,241,234,0.65)', marginBottom: 14 }}
        >
          <span className="dot" style={{ background: 'var(--orange)' }} />
          <span>{data.eyebrow || 'DAY 16 · KANAK INTERACTIVE 5-CARD FAN'}</span>
        </div>
        <h2 className="h-lg" style={{ color: 'var(--snow)', margin: 0 }}>
          {data.title || 'VERIFIED HONOURS & BUILDS'}
        </h2>
        <p style={{ marginTop: 14, fontSize: 15, color: 'rgba(244,241,234,0.72)' }}>
          {data.offer || 'HOVER ANY CARD IN THE DECK TO SPREAD THE FAN & INSPECT CREDENTIAL TELEMETRY'}
        </p>
        <div className="kanak-fan-toggle" style={{ marginTop: 16 }}>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="t-mono"
            style={{
              padding: '7px 14px',
              background: open ? 'var(--orange)' : 'rgba(244,241,234,0.1)',
              color: open ? 'var(--ink)' : 'var(--snow)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {open ? 'FOLD STACK' : 'SPREAD FAN DECK'}
          </button>
        </div>
      </div>

      {/* Interactive 5-Card Fan Container */}
      <div
        className="kanak-fan-stage"
        style={{
          position: 'relative',
          height: 490,
          marginTop: 48,
        }}
      >
        <div className="kanak-fan-center" style={{ position: 'absolute', left: '50%', top: 24 }}>
          {cards.map((c, i) => {
            const mid = (cards.length - 1) / 2;
            const d = i - mid;
            const isHot = hot === i;
            const aside = hot === null || isHot ? 0 : i < hot ? -46 : 46;
            const transform = open
              ? `translateX(${d * 215 + aside}px) translateY(${Math.abs(d) * 28 - (isHot ? 32 : 0)}px) rotate(${d * (isHot ? 3.5 : 6.5)}deg) scale(${isHot ? 1.12 : d === 0 ? 1.02 : 0.93})`
              : `translateX(${d * 18}px) translateY(${Math.abs(d) * 6}px) rotate(${d * 3}deg) scale(${d === 0 ? 1 : 0.95})`;

            const imgSrc =
              c.image ||
              makeGarmentCutout({
                code: c.code || `0${i + 1}`,
                title: c.name,
                subtitle: c.sub || c.issuer || 'VERIFIED',
                accent: i % 2 === 0 ? '#dd5a2b' : '#b7d4e8',
                dark: true,
                side: 'front',
                tags: c.tags || ['VERIFIED', 'PRODUCTION'],
                stat: c.price || 'CERTIFIED',
              });

            return (
              <figure
                key={c.name + i}
                className="kanak-fan-card"
                onMouseEnter={() => enter(i)}
                onMouseLeave={leave}
                onClick={() => {
                  if (c.href) window.open(c.href, '_blank', 'noopener,noreferrer');
                  else setOpen(true);
                }}
                data-cursor={c.href ? 'OPEN LINK ↗' : 'INSPECT'}
                style={{
                  position: 'absolute',
                  marginLeft: -135,
                  width: 270,
                  height: 400,
                  overflow: 'hidden',
                  background: '#1c1d1a',
                  border: isHot ? '2px solid var(--orange)' : '1px solid rgba(244,241,234,0.22)',
                  transform,
                  zIndex: isHot ? 20 : 10 - Math.round(Math.abs(d)),
                  boxShadow: isHot
                    ? '0 45px 80px rgba(0,0,0,0.65)'
                    : '0 24px 48px rgba(0,0,0,0.45)',
                  transition: 'transform 0.6s cubic-bezier(.22,1,.36,1), box-shadow 0.4s ease',
                  cursor: 'pointer',
                }}
              >
                <img
                  src={imgSrc}
                  alt={c.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <figcaption
                  style={{
                    position: 'absolute',
                    inset: 'auto 0 0 0',
                    background: 'linear-gradient(to top, rgba(20,20,19,0.96) 55%, transparent)',
                    padding: '44px 18px 18px',
                    textAlign: 'left',
                    opacity: open || d === 0 ? 1 : 0,
                    transition: 'opacity 0.4s ease',
                  }}
                >
                  <div className="t-mono" style={{ color: 'var(--orange)', fontSize: 10 }}>
                    {c.price}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 16,
                      lineHeight: 1.15,
                      color: 'var(--snow)',
                      marginTop: 4,
                    }}
                  >
                    {c.name}
                  </div>
                  {c.sub && (
                    <div style={{ fontSize: 12, color: 'rgba(244,241,234,0.68)', marginTop: 4 }}>
                      {c.sub}
                    </div>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
