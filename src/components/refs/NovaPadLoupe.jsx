import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/kerbMotion';
import { makeArchitectureSvg } from '../../lib/kerbVisuals';

const ZOOM = 2.35;

/**
 * Ported from day-15-nova-x/site/components/PadLoupe.tsx
 * Interactive 2.4x Optical Magnifying Loupe over an Engineering Schematic Board.
 * Scrubs through stops on scroll AND allows free interactive mouse/pointer inspection!
 * Restyled strictly in day-20-kerbcode colours & fonts.
 */
export default function NovaPadLoupe({ data }) {
  const cardRef = useRef(null);
  const lensRef = useRef(null);
  const innerRef = useRef(null);
  const [activeStop, setActiveStop] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const stops = data?.stops || [
    {
      x: 0.28,
      y: 0.38,
      t: 'VECTOR RAG & LLM ORCHESTRATION',
      d: 'Sub-second semantic retrieval over domain corpora with LangChain, FAISS, and Gemini/Groq inference.',
    },
    {
      x: 0.54,
      y: 0.52,
      t: 'BIOMETRIC KEYSTROKE DYNAMICS',
      d: 'Continuous authentication measuring flight-time & dwell-time variance to stop session hijacking.',
    },
    {
      x: 0.76,
      y: 0.36,
      t: 'DISTRIBUTED EDGE & CLOUD TELEMETRY',
      d: 'Dockerized microservices with FastAPI, WebSockets, and ESP8266/IoT sensor pipelines.',
    },
  ];

  const boardImg =
    data?.image ||
    makeArchitectureSvg({
      code: 'SYS-LOUPE-2.4X',
      title: data?.boardTitle || 'MULTI-AGENT & FULL-STACK TOPOLOGY',
      subtitle: 'HOVER OR CLICK ANY STOP TO MAGNIFY 2.4X',
      nodes: ['LANGGRAPH', 'FAISS VECTOR DB', 'FASTAPI', 'REACT 18', 'KEYSTROKE BIO', 'DOCKER'],
      metrics: [
        { k: 'THROUGHPUT', v: '99.4% PRECISION' },
        { k: 'LATENCY', v: '< 120MS P95' },
        { k: 'SECURITY', v: 'ZERO-TRUST BIO' },
      ],
      variant: 0,
    });

  const place = useCallback((x, y, zoom = ZOOM) => {
    const c = cardRef.current;
    const l = lensRef.current;
    const n = innerRef.current;
    if (!c || !l || !n) return;
    const W = c.clientWidth;
    const H = c.clientHeight;
    const R = l.offsetWidth / 2;
    l.style.transform = `translate3d(${x * W - R}px, ${y * H - R}px, 0)`;
    n.style.width = `${W * zoom}px`;
    n.style.height = `${H * zoom}px`;
    n.style.transform = `translate3d(${-x * W * zoom + R}px, ${-y * H * zoom + R}px, 0)`;
  }, []);

  useEffect(() => {
    const target = stops[activeStop] || stops[0];
    place(target.x, target.y);
    if (prefersReducedMotion()) return;

    const tick = (time) => {
      if (isHovering) return;
      const t = stops[activeStop] || stops[0];
      const bx = t.x + Math.sin(time * 1.3) * 0.018;
      const by = t.y + Math.cos(time * 1.05) * 0.02;
      place(bx, by, ZOOM + Math.sin(time * 1.8) * 0.15);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [activeStop, isHovering, place, stops]);

  const handlePointerMove = (e) => {
    const c = cardRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = Math.min(0.92, Math.max(0.08, (e.clientX - rect.left) / rect.width));
    const y = Math.min(0.9, Math.max(0.1, (e.clientY - rect.top) / rect.height));
    place(x, y, ZOOM);

    // Highlight nearest stop
    let best = 0;
    let bestDist = Infinity;
    stops.forEach((s, i) => {
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    if (best !== activeStop) setActiveStop(best);
  };

  if (!data) return null;

  return (
    <section
      id={data.id || 'loupe'}
      style={{
        background: 'var(--studio)',
        color: 'var(--ink)',
        padding: 'clamp(76px, 9vw, 132px) var(--pad)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div
        className="nova-loupe-grid"
        style={{
          maxWidth: 1360,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))',
          gap: 'clamp(32px, 4vw, 56px)',
          alignItems: 'center',
        }}
      >
        {/* Left: Schematic Card with 2.4x Optical Lens */}
        <div
          ref={cardRef}
          className="nova-loupe-card"
          onPointerEnter={() => setIsHovering(true)}
          onPointerLeave={() => setIsHovering(false)}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          data-cursor="MAGNIFY 2.4×"
          style={{
            position: 'relative',
            height: 510,
            background: 'var(--ink)',
            border: '2px solid var(--ink)',
            overflow: 'hidden',
            cursor: 'crosshair',
            boxShadow: '0 26px 54px rgba(20,20,19,0.18)',
          }}
        >
          <img
            src={boardImg}
            alt="Architecture Blueprint"
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />

          {/* Hotspots on the board */}
          {stops.map((s, idx) => (
            <button
              key={s.t}
              type="button"
              onClick={() => setActiveStop(idx)}
              style={{
                position: 'absolute',
                left: `${s.x * 100}%`,
                top: `${s.y * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: activeStop === idx ? 'var(--orange)' : 'rgba(20,20,19,0.85)',
                color: activeStop === idx ? 'var(--ink)' : 'var(--snow)',
                border: '2px solid var(--snow)',
                fontFamily: 'var(--font-display)',
                fontSize: 10,
                zIndex: 1,
                cursor: 'pointer',
              }}
            >
              0{idx + 1}
            </button>
          ))}

          {/* 2.4x Magnifying Lens */}
          <div
            ref={lensRef}
            className="nova-loupe-lens"
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              left: 0,
              top: 0,
              zIndex: 3,
              width: 216,
              height: 216,
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'var(--ink)',
              border: '3px solid var(--orange)',
              boxShadow: '0 24px 50px rgba(0,0,0,0.55), inset 0 0 0 2px var(--snow)',
            }}
          >
            <div ref={innerRef} style={{ position: 'absolute', left: 0, top: 0 }}>
              <img
                src={boardImg}
                alt=""
                draggable={false}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>

          <span
            className="t-mono nova-loupe-badge-l"
            style={{
              position: 'absolute',
              bottom: 16,
              left: 20,
              background: 'rgba(20,20,19,0.85)',
              color: 'var(--snow)',
              padding: '5px 10px',
              zIndex: 4,
            }}
          >
            × {ZOOM.toFixed(1)} · OPTICAL ARCHITECTURE LOUPE
          </span>
          <span
            className="t-mono nova-loupe-badge-r"
            style={{
              position: 'absolute',
              bottom: 16,
              right: 20,
              background: 'var(--orange)',
              color: 'var(--ink)',
              padding: '5px 10px',
              fontWeight: 700,
              zIndex: 4,
            }}
          >
            MOVE CURSOR OR CLICK STOPS
          </span>
        </div>

        {/* Right: Inspection Stops */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            <span className="dot" />
            <span>{data.eyebrow || 'DAY 15 · NOVA-X 2.4× OPTICAL LOUPE'}</span>
          </div>
          <h2 className="h-lg" style={{ margin: 0 }}>
            {data.title || 'INSPECT THE INTERNALS.'}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', marginTop: 18 }}>
            {data.body ||
              'Move the 2.4× optical loupe across the system topology or click any stop below to inspect how data, models, and security layers interlock in production.'}
          </p>

          <ol style={{ listStyle: 'none', padding: 0, margin: '28px 0 0', borderTop: '1px solid var(--line-strong)' }}>
            {stops.map((s, k) => {
              const on = k === activeStop;
              return (
                <li
                  key={s.t}
                  onClick={() => setActiveStop(k)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '48px 1fr',
                    padding: '18px 12px',
                    borderBottom: '1px solid var(--line-strong)',
                    background: on ? 'rgba(221,90,43,0.1)' : 'transparent',
                    opacity: on ? 1 : 0.55,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 15,
                      color: 'var(--orange)',
                    }}
                  >
                    0{k + 1}
                  </span>
                  <div>
                    <p
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 16,
                        margin: 0,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {s.t}
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 6, marginBottom: 0 }}>
                      {s.d}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
