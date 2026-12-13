import React from 'react';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

/**
 * Ported from day-1-watch-brand/site/components/PrivilegeBento.tsx & Specsheet.tsx
 * Combines the Asymmetric 4-Column Bento Grid + Roman-Numeral Catalogue Spec Table.
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function WatchBento({ data }) {
  if (!data) return null;

  const tiles = data.tiles || [];
  const perks = data.perks || [];
  const figures = data.figures || [];

  const renderPhotoTile = (t, idx, className = '') => {
    const src =
      t.image ||
      makeArchitectureSvg({
        code: `PLATE-0${idx + 1}`,
        title: t.title,
        subtitle: t.text,
        nodes: t.tags || ['HONOUR', 'LEADERSHIP', 'EXCELLENCE'],
        variant: idx,
      });

    return (
      <div
        key={t.title + idx}
        className={className}
        style={{
          position: 'relative',
          minHeight: 250,
          overflow: 'hidden',
          background: 'var(--ink)',
          color: 'var(--snow)',
          border: '1px solid var(--line-strong)',
        }}
      >
        <img
          src={src}
          alt={t.title}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.85,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(20,20,19,0.92), transparent 65%)',
          }}
        />
        <div style={{ position: 'absolute', inset: 'auto 24px 22px 24px' }}>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(18px, 1.8vw, 26px)',
              margin: 0,
              color: 'var(--snow)',
            }}
          >
            {t.title}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'rgba(244,241,234,0.78)' }}>{t.text}</p>
        </div>
      </div>
    );
  };

  const renderPerkTile = (p, idx) => (
    <div
      key={p.title + idx}
      style={{
        minHeight: 220,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'var(--studio)',
        color: 'var(--ink)',
        border: '1px solid var(--line-strong)',
        padding: 26,
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 34,
          lineHeight: 1,
          color: 'var(--orange)',
        }}
      >
        {p.mark}
      </span>
      <div>
        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 16,
            margin: 0,
          }}
        >
          {p.title}
        </p>
        <p style={{ marginTop: 8, marginBottom: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--muted)' }}>
          {p.text}
        </p>
      </div>
    </div>
  );

  return (
    <section
      id={data.id || 'watch-bento'}
      style={{
        background: 'var(--khaki)',
        color: 'var(--ink)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 20,
            paddingBottom: 24,
            marginBottom: 40,
            borderBottom: '1px solid var(--line-strong)',
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              <span className="dot" />
              <span>{data.eyebrow || 'DAY 01 · MERIDIAN PRIVILEGE BENTO & SPECSHEET'}</span>
            </div>
            <h2 className="h-lg" style={{ margin: 0 }}>
              {data.heading || 'AWARDS, LEADERSHIP & KEY FIGURES'}
            </h2>
          </div>
          <span className="t-mono" style={{ color: 'var(--muted)' }}>
            ROMAN CATALOGUE LEDGER · VERIFIED TRACK RECORD
          </span>
        </div>

        {/* 4-Column Privilege Bento Grid */}
        {tiles.length >= 3 && perks.length >= 3 && (
          <div
            className="wb-bento-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
              gap: 16,
              marginBottom: 72,
            }}
          >
            {renderPhotoTile(tiles[0], 0, 'wb-tile-span2')}
            {renderPerkTile(perks[0], 0)}
            {renderPerkTile(perks[1], 1)}
            {renderPhotoTile(tiles[1], 1)}
            {renderPhotoTile(tiles[2], 2)}
            {renderPerkTile(perks[2], 2)}
          </div>
        )}

        {/* Roman-Numeral Catalogue Specsheet (from Day 1 Specsheet.tsx) */}
        {figures.length > 0 && (
          <div
            className="wb-spec-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
              gap: 44,
              alignItems: 'start',
            }}
          >
            <div>
              <div className="eyebrow" style={{ marginBottom: 12 }}>
                <span className="dot" />
                <span>{data.figuresEyebrow || 'CATALOGUE SPECSHEET'}</span>
              </div>
              <h3 className="h-md" style={{ margin: 0 }}>
                {data.figuresHeading || 'MEASURED BY THE NUMBERS.'}
              </h3>
              <p style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>
                {data.figuresSub ||
                  'Every academic score, production metric, and leadership milestone audited for HR & executive evaluation.'}
              </p>
            </div>

            <div style={{ borderBottom: '1px solid var(--line-strong)' }}>
              {figures.map((r) => (
                <div
                  key={r.label}
                  className="wb-spec-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '48px minmax(180px, 1fr) 1.2fr',
                    alignItems: 'baseline',
                    gap: 20,
                    padding: '24px 0',
                    borderTop: '1px solid var(--line-strong)',
                  }}
                >
                  <span
                    className="wb-spec-num"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 16,
                      color: 'var(--orange)',
                    }}
                  >
                    {r.n}
                  </span>
                  <div className="wb-spec-val">
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(32px, 3.8vw, 54px)',
                        lineHeight: 0.95,
                        color: 'var(--ink)',
                      }}
                    >
                      {r.value}
                      {r.suffix || ''}
                    </span>
                    <span className="t-mono" style={{ display: 'block', marginTop: 6, color: 'var(--muted)' }}>
                      {r.label}
                    </span>
                  </div>
                  <p className="wb-spec-note" style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'var(--muted)' }}>{r.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
