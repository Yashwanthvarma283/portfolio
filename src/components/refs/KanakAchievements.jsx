import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic, pad2, prefersReducedMotion } from '../../lib/kerbMotion';

const ITEM_HEIGHT = 124;

function CgpaSeal({ data, pathId, size = 148 }) {
  return (
    <svg
      className="ka-seal-svg"
      viewBox="0 0 220 220"
      width={size}
      height={size}
      aria-label={`${data?.sealTop || 'SIMATS CGPA'} ${data?.sealValue || '9.4'}`}
    >
      <circle
        cx="110"
        cy="110"
        r="102"
        fill="none"
        stroke="rgba(14,15,17,0.22)"
        strokeWidth="1.2"
      />
      <g className="ka-spin">
        <defs>
          <path
            id={pathId}
            d="M 110, 110 m -82, 0 a 82,82 0 1,1 164,0 a 82,82 0 1,1 -164,0"
          />
        </defs>
        <text
          fill="#0E0F11"
          fontSize="9"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          letterSpacing="3"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {data?.ringText || 'HONOURS • SIMATS • 9.4 CGPA • VERIFIED • '}
          </textPath>
        </text>
      </g>
      <circle
        cx="110"
        cy="110"
        r="62"
        fill="none"
        stroke="#EC6A2C"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <circle
        cx="110"
        cy="110"
        r="54"
        fill="#F6F6F4"
        stroke="#0E0F11"
        strokeWidth="1.2"
      />
      <text
        x="110"
        y="90"
        textAnchor="middle"
        fill="rgba(14,15,17,0.62)"
        fontSize="8.5"
        fontFamily="var(--font-mono)"
        letterSpacing="2"
      >
        {data?.sealTop || 'SIMATS CGPA'}
      </text>
      <text
        x="110"
        y="121"
        textAnchor="middle"
        fill="#0E0F11"
        fontSize="31"
        fontWeight="700"
        fontFamily="var(--font-display)"
      >
        {data?.sealValue || '9.4'}
      </text>
      <text
        x="110"
        y="141"
        textAnchor="middle"
        fill="#EC6A2C"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-mono)"
        letterSpacing="1.8"
      >
        {data?.sealBottom || 'BEST STUDENT'}
      </text>
    </svg>
  );
}

/**
 * Achievements & Credentials section matching KerbLineup (Internship / Experience):
 * Left pinned scrolling title rail with smooth ScrollTrigger snap and counter,
 * Right synchronized details panel with the rotating 9.4 CGPA circle.
 */
export default function KanakAchievements({ data }) {
  const outer = useRef(null);
  const ghost = useRef(null);
  const triggerRef = useRef(null);
  const activeIdxRef = useRef(0);
  const itemRefs = useRef([]);
  const sealDesktopId = useId();
  const sealMobileId = useId();

  const entries = data?.items || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusY, setFocusY] = useState(300);

  useEffect(() => {
    const updateFocus = () => {
      if (typeof window !== 'undefined') {
        const calculated = Math.min(380, Math.max(220, Math.round(window.innerHeight * 0.4)));
        setFocusY(calculated);
      }
    };
    updateFocus();
    window.addEventListener('resize', updateFocus);
    return () => window.removeEventListener('resize', updateFocus);
  }, []);

  const goToIndex = useCallback(
    (targetIndex) => {
      const total = entries.length;
      const bounded = Math.max(0, Math.min(total - 1, targetIndex));
      setActiveIndex(bounded);
      activeIdxRef.current = bounded;

      if (typeof window === 'undefined' || window.innerWidth < 900) return;

      const st = triggerRef.current;
      if (st && st.start !== undefined && st.end !== undefined) {
        const step = 1 / Math.max(1, total - 1);
        const targetScroll = st.start + bounded * step * (st.end - st.start);
        if (window.lenis) {
          window.lenis.scrollTo(targetScroll, {
            duration: 0.65,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        }
      }

      if (itemRefs.current[bounded]) {
        itemRefs.current[bounded].focus();
      }
    },
    [entries.length]
  );

  const handleKeyDown = useCallback(
    (e, index) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goToIndex(index + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToIndex(index - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToIndex(entries.length - 1);
      }
    },
    [goToIndex, entries.length]
  );

  useEffect(() => {
    if (isStatic() || !outer.current || !entries.length) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px)', () => {
      const total = entries.length;
      const step = 1 / Math.max(1, total - 1);

      const st = ScrollTrigger.create({
        id: 'achievements-pin-trigger',
        trigger: outer.current,
        start: 'top top',
        end: 'bottom bottom',
        snap: {
          snapTo: (val) => Math.round(val / step) * step,
          duration: { min: 0.25, max: 0.5 },
          delay: 0.12,
          ease: 'power1.inOut',
        },
        onUpdate: (self) => {
          const p = self.progress;
          if (ghost.current) {
            gsap.set(ghost.current, { x: -p * 380 });
          }
          const i = Math.min(total - 1, Math.max(0, Math.round(p * (total - 1))));
          if (i !== activeIdxRef.current) {
            activeIdxRef.current = i;
            setActiveIndex(i);
          }
        },
      });

      triggerRef.current = st;

      return () => {
        st.kill();
        triggerRef.current = null;
      };
    });

    return () => {
      mm.revert();
    };
  }, [entries.length]);

  if (!entries.length) return null;

  const activeEntry = entries[activeIndex] || entries[0];
  const trackOffset = focusY - activeIndex * ITEM_HEIGHT;
  const isReduced = prefersReducedMotion();

  return (
    <section
      ref={outer}
      id={data?.id || 'achievements'}
      data-nav="light"
      className="pin lineup"
      style={{ '--pin': `${entries.length * 100}vh` }}
    >
      <div className="pin-in">
        {/* Outlined background text */}
        <div ref={ghost} className="ls-ghost" aria-hidden>
          ACHIEVEMENTS · HONOURS · CERTIFICATES
        </div>

        {/* Mobile Header w/ Reused 9.4 CGPA Circle */}
        <div className="ka-mobile-head">
          <div>
            <p className="k-eyebrow">{data?.eyebrow || 'Honours & Credentials'}</p>
            <h2 className="k-h2" style={{ marginTop: 8 }}>
              {data?.heading || 'Achievements'}
            </h2>
          </div>
          <CgpaSeal data={data} pathId={sealMobileId} size={132} />
        </div>

        {/* Desktop 2-Column Focus Layout (>= 900px), matching KerbLineup */}
        <div className="exp-grid">
          {/* Left Column: Scrolling Titles Rail */}
          <div className="exp-left-col">
            <ol
              className="exp-list-track"
              style={{
                transform: `translate3d(0, ${trackOffset}px, 0)`,
                transition: isReduced ? 'none' : 'transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
              role="tablist"
              aria-label="Achievements and Certifications"
            >
              {entries.map((item, i) => {
                const isActive = i === activeIndex;
                const dist = Math.abs(i - activeIndex);

                let opacity = 0.1;
                let scale = 0.8;
                if (dist === 0) {
                  opacity = 1;
                  scale = 1;
                } else if (dist === 1) {
                  opacity = 0.42;
                  scale = 0.9;
                } else if (dist === 2) {
                  opacity = 0.22;
                  scale = 0.84;
                }

                return (
                  <li key={item.id || i} role="presentation">
                    <button
                      ref={(el) => (itemRefs.current[i] = el)}
                      type="button"
                      role="tab"
                      id={`ach-tab-${item.id || i}`}
                      aria-controls={`ach-panel-${item.id || i}`}
                      aria-selected={isActive}
                      tabIndex={0}
                      className={`exp-item ka-title-item ${isActive ? 'is-active' : ''}`}
                      onClick={() => goToIndex(i)}
                      onKeyDown={(e) => handleKeyDown(e, i)}
                      style={{
                        opacity: isReduced ? (isActive ? 1 : 0.4) : opacity,
                        transform: isReduced ? 'none' : `scale(${scale})`,
                      }}
                    >
                      <span className="exp-item-num">{pad2(i + 1)}</span>
                      <span className="exp-item-title">{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Column: Reused 9.4 CGPA Circle + Synchronized Details Panel */}
          <div className="exp-right-col" style={{ paddingTop: `${focusY}px` }}>
            <div className="ka-seal-anchor">
              <CgpaSeal data={data} pathId={sealDesktopId} size={142} />
            </div>

            <div
              className="exp-details-panel"
              id={`ach-panel-${activeEntry.id || activeIndex}`}
              role="tabpanel"
              aria-labelledby={`ach-tab-${activeEntry.id || activeIndex}`}
            >
              <div key={activeEntry.id || activeIndex} className="exp-details-card">
                <span className="exp-pill">
                  {activeEntry.category || 'HONOUR'} · {activeEntry.year}
                </span>

                <div className="exp-meta-row ka-meta-row">
                  <span>{activeEntry.issuer}</span>
                  {activeEntry.badge && (
                    <>
                      <span className="exp-meta-sep" aria-hidden>
                        /
                      </span>
                      <span>{activeEntry.badge}</span>
                    </>
                  )}
                </div>

                <ul className="exp-bullets">
                  <li className="exp-bullet-item">
                    <span className="exp-bullet-marker" aria-hidden />
                    <span>{activeEntry.desc}</span>
                  </li>
                  {activeEntry.highlight && (
                    <li className="exp-bullet-item">
                      <span className="exp-bullet-marker" aria-hidden />
                      <span>{activeEntry.highlight}</span>
                    </li>
                  )}
                </ul>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div className="exp-tags" style={{ width: 'auto' }}>
                    {activeEntry.badge && (
                      <span className="exp-tag-chip">{activeEntry.badge}</span>
                    )}
                    {activeEntry.year && (
                      <span className="exp-tag-chip">{activeEntry.year}</span>
                    )}
                  </div>

                  {activeEntry.link && (
                    <a
                      href={activeEntry.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ka-verify-link"
                    >
                      {activeEntry.linkLabel || 'Verify'} <span className="ka-arrow">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Accordion View (< 900px) */}
        <div className="exp-accordion">
          {entries.map((item, i) => {
            const isExpanded = i === activeIndex;
            return (
              <div key={item.id || i} className={`exp-acc-item ${isExpanded ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="exp-acc-header"
                  onClick={() => setActiveIndex(isExpanded ? -1 : i)}
                  aria-expanded={isExpanded}
                >
                  <span className="exp-acc-num">{pad2(i + 1)}</span>
                  <span className="exp-acc-title">{item.title}</span>
                  <span className="exp-acc-icon" aria-hidden>
                    {isExpanded ? '−' : '+'}
                  </span>
                </button>
                {isExpanded && (
                  <div className="exp-acc-body">
                    <span className="exp-pill">
                      {item.category || 'HONOUR'} · {item.year}
                    </span>
                    <div className="exp-meta-row ka-meta-row">
                      <span>{item.issuer}</span>
                      {item.badge && (
                        <>
                          <span className="exp-meta-sep">/</span>
                          <span>{item.badge}</span>
                        </>
                      )}
                    </div>
                    <ul className="exp-bullets">
                      <li className="exp-bullet-item">
                        <span className="exp-bullet-marker" />
                        <span>{item.desc}</span>
                      </li>
                      {item.highlight && (
                        <li className="exp-bullet-item">
                          <span className="exp-bullet-marker" />
                          <span>{item.highlight}</span>
                        </li>
                      )}
                    </ul>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ka-verify-link"
                      >
                        {item.linkLabel || 'Verify'} <span className="ka-arrow">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Counter at bottom left */}
        <div className="exp-counter" aria-live="polite">
          <div className="exp-counter-num-wrap">
            <span key={activeIndex} className="exp-counter-num">
              {activeIndex >= 0 ? pad2(activeIndex + 1) : '—'}
            </span>
          </div>
          <span className="exp-counter-sep">/</span>
          <span className="exp-counter-total">{pad2(entries.length)}</span>
        </div>
      </div>
    </section>
  );
}
