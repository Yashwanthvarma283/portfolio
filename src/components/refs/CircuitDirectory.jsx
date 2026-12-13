import React, { useState } from 'react';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

/**
 * Ported from dat-4-circuit-square/site/components/Directory.tsx
 * Store/Domain Directory Board: rows light up with a horizontal gradient spill on hover,
 * glowing status indicator, and sliding schematic preview.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function CircuitDirectory({ data }) {
  const [hovered, setHovered] = useState(null);

  if (!data || !data.rows) return null;

  return (
    <section
      id={data.id || 'directory'}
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
            marginBottom: 40,
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              <span className="dot" />
              <span>{data.eyebrow || 'DAY 04 · CIRCUIT SQUARE DOMAIN DIRECTORY'}</span>
            </div>
            <h2 className="h-lg" style={{ margin: 0 }}>
              {data.heading || 'ENGINEERING FLOOR DIRECTORY'}
            </h2>
          </div>
          <p className="t-mono" style={{ maxWidth: 340, color: 'var(--muted)', margin: 0 }}>
            {data.sub || 'EACH WING HAS ITS OWN STACK & TELEMETRY. HOVER ANY FLOOR TO ILLUMINATE.'}
          </p>
        </div>

        <div style={{ borderTop: '2px solid var(--ink)' }}>
          {data.rows.map((r, idx) => {
            const isHot = hovered === idx;
            const imgSrc =
              r.image ||
              makeArchitectureSvg({
                code: r.no,
                title: r.title,
                subtitle: r.light,
                nodes: r.tags || ['PRODUCTION', 'VERIFIED'],
                variant: idx,
              });

            return (
              <a
                key={r.no}
                href={r.href || '#join'}
                target={r.href?.startsWith('http') ? '_blank' : undefined}
                rel={r.href?.startsWith('http') ? 'noreferrer' : undefined}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                data-cursor="ENTER WING"
                className="cd-row"
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: '72px 1.4fr 220px 180px',
                  alignItems: 'center',
                  gap: 24,
                  padding: '26px 20px',
                  borderBottom: '1px solid var(--line-strong)',
                  overflow: 'hidden',
                  color: 'var(--ink)',
                  textDecoration: 'none',
                }}
              >
                {/* Horizontal Light Spill on Hover */}
                <span
                  aria-hidden="true"
                  style={{
                    pointerEvents: 'none',
                    position: 'absolute',
                    inset: 0,
                    transformOrigin: 'left center',
                    transform: isHot ? 'scaleX(1)' : 'scaleX(0)',
                    transition: 'transform 0.55s cubic-bezier(.65,0,.35,1)',
                    background: 'linear-gradient(90deg, rgba(221,90,43,0.18), rgba(183,212,232,0.12), transparent)',
                  }}
                />

                <span className="t-mono" style={{ position: 'relative', color: 'var(--muted)', fontWeight: 700 }}>
                  {r.no}
                </span>

                <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(20px, 2.4vw, 32px)',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {r.title}
                  </span>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>{r.note}</span>
                </span>

                <span
                  className="t-mono"
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: 'var(--orange)',
                      boxShadow: isHot ? '0 0 18px 4px var(--orange)' : 'none',
                      transition: 'box-shadow 0.3s ease',
                    }}
                  />
                  <span>
                    <strong style={{ display: 'block', color: 'var(--ink)' }}>{r.light}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: 10 }}>{r.count}</span>
                  </span>
                </span>

                <span
                  className="cd-thumb-wrap"
                  style={{
                    position: 'relative',
                    height: 82,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt=""
                    style={{
                      height: '100%',
                      width: 140,
                      objectFit: 'cover',
                      border: '1px solid var(--ink)',
                      transform: isHot ? 'translateX(-8px) scale(1.05)' : 'translateX(0) scale(1)',
                      transition: 'transform 0.45s ease',
                    }}
                  />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
