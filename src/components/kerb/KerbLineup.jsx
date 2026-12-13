import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic, pad2, prefersReducedMotion } from '../../lib/kerbMotion';

export const EXPERIENCE_ENTRIES = [
  {
    id: 'tradeworksai',
    type: 'INTERNSHIP',
    title: 'TradeworksAI',
    org: 'TradeworksAI',
    role: 'Mobile App Developer Intern',
    mode: 'Remote · US-Based Startup',
    date: 'Internship',
    shortDate: 'Internship',
    bullets: [
      'Building the mobile products of a US-based startup, shipping to both Android and iOS from a single Flutter codebase.',
      'Developed TradeworksOne, the organization’s official mobile app, and built TradeworksSelect, the contractor partner app.',
      'Set up CI/CD build pipelines with Codemagic and managed iOS releases through App Store Connect.',
      'Worked with Google Cloud services to support app functionality.',
    ],
    tags: ['Flutter', 'Dart', 'Google Cloud', 'Codemagic', 'CI/CD', 'Mobile Development'],
  },
  {
    id: 'eduversity',
    type: 'INTERNSHIP',
    title: 'Edu-versity',
    org: 'Edu-versity',
    role: 'Artificial Intelligence Intern',
    mode: 'Remote',
    date: '2024',
    shortDate: '2024',
    bullets: [
      'Completed hands-on Artificial Intelligence internship training, applying core AI and machine learning workflows to structured problem statements.',
      'Built and evaluated foundational ML pipelines and Python-based prototypes leading to the Edu-versity AI Internship Certificate.',
    ],
    tags: ['Artificial Intelligence', 'Machine Learning', 'Python'],
  },
  {
    id: 'cognifyz',
    type: 'INTERNSHIP',
    title: 'Cognifyz Technologies',
    org: 'Cognifyz Technologies',
    role: 'Full Stack Development Intern',
    mode: 'Remote',
    date: 'May 2025 – June 2025',
    shortDate: 'May – Jun 2025',
    bullets: [
      'Built full-stack web applications using Spring Boot, JDBC, and Thymeleaf with a clean layered architecture (controller, service, repository).',
      'Designed and implemented RESTful APIs for application modules, enabling efficient communication between frontend and backend.',
      'Implemented secure user authentication and role-based access control, improving application security and user management.',
    ],
    tags: ['Spring Boot', 'JDBC', 'Thymeleaf', 'REST APIs', 'RBAC'],
  },
];

const ITEM_HEIGHT = 124; // px per list row for fixed focus translation

export default function KerbLineup({ config }) {
  const outer = useRef(null);
  const ghost = useRef(null);
  const triggerRef = useRef(null);
  const activeIdxRef = useRef(0);
  const itemRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [focusY, setFocusY] = useState(300);

  // Normalize entries from config.items (or default to EXPERIENCE_ENTRIES)
  const entries = useMemo(() => {
    const rawItems = config?.items;
    if (!Array.isArray(rawItems) || !rawItems.length) {
      return EXPERIENCE_ENTRIES;
    }
    return rawItems.map((match, i) => {
      const base = EXPERIENCE_ENTRIES.find((b) => b.id === match.id);
      const fallbackBullets =
        Array.isArray(match.highlights) && match.highlights.length
          ? match.highlights.map((h) => `${h.title}: ${h.desc}`)
          : [match.solved || match.note || match.pitch].filter(Boolean);
      const bullets = (
        Array.isArray(match.bullets) && match.bullets.length
          ? match.bullets
          : base?.bullets || fallbackBullets
      ).filter((b) => typeof b === 'string' && !b.trim().toUpperCase().startsWith('TODO'));

      return {
        id: match.id || base?.id || `item-${i}`,
        type: match.type || base?.type || 'BUILD',
        title: match.name || match.title || base?.title || 'Milestone',
        org: match.company || match.issuer || base?.org || '',
        role: match.role || base?.role || match.badge || 'Engineering Build',
        mode: match.mode || base?.mode || (match.live ? 'Live + Source' : 'Open Source'),
        date: match.period || match.year || match.meta || base?.date || '',
        shortDate: base?.shortDate || match.year || match.period || base?.date || '',
        bullets,
        tags:
          Array.isArray(match.tags) && match.tags.length
            ? match.tags
            : match.tools || match.tech || base?.tags || [],
      };
    });
  }, [config?.items]);

  // Compute fixed vertical focus line (roughly 40% of viewport height)
  useEffect(() => {
    const updateFocus = () => {
      if (typeof window !== 'undefined') {
        const calculated = Math.min(380, Math.max(220, Math.round(window.innerHeight * 0.40)));
        setFocusY(calculated);
      }
    };
    updateFocus();
    window.addEventListener('resize', updateFocus);
    return () => window.removeEventListener('resize', updateFocus);
  }, []);

  // Smooth scroll navigation to step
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
        const targetProgress = bounded * step;
        const targetScroll = st.start + targetProgress * (st.end - st.start);

        if (window.lenis) {
          window.lenis.scrollTo(targetScroll, {
            duration: 0.65,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        }
      }

      // Move DOM focus to that button for accessibility
      if (itemRefs.current[bounded]) {
        itemRefs.current[bounded].focus();
      }
    },
    [entries.length]
  );

  // Keyboard navigation on list items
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

  // GSAP ScrollTrigger pinning with snap (active only on >= 900px screens)
  useEffect(() => {
    if (isStatic() || !outer.current || !entries.length) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px)', () => {
      const total = entries.length;
      const step = 1 / Math.max(1, total - 1);

      const st = ScrollTrigger.create({
        id: 'experience-pin-trigger',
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
      id="lineup"
      data-nav="light"
      className="pin lineup"
      style={{ '--pin': `${entries.length * 100}vh` }}
    >
      <div id="experience" style={{ position: 'absolute', top: 0, left: 0 }} aria-hidden />

      <div className="pin-in">
        {/* Outlined background text */}
        <div ref={ghost} className="ls-ghost" aria-hidden>
          {config?.ghost || 'INTERNSHIPS · EXPERIENCE'}
        </div>

        {/* Mobile Section Header (< 900px) */}
        <div className="exp-mobile-head">
          <p className="k-eyebrow">{config?.tag || 'Experience & Milestones'}</p>
          <h2 className="k-h2" style={{ marginTop: 8 }}>
            {config?.ghost ? config.ghost.split('·')[0].trim() : 'Experience'}
          </h2>
        </div>

        {/* Desktop 2-Column Focus Layout (>= 900px) */}
        <div className="exp-grid">
          {/* Left Column: Focus List */}
          <div className="exp-left-col">
            <ol
              className="exp-list-track"
              style={{
                transform: `translate3d(0, ${trackOffset}px, 0)`,
                transition: isReduced ? 'none' : 'transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
              role="tablist"
              aria-label="Experience & Milestones"
            >
              {entries.map((item, i) => {
                const isActive = i === activeIndex;
                const dist = Math.abs(i - activeIndex);

                // Progressive scaling and dimming for entries away from focus line
                let opacity = 0.1;
                let scale = 0.8;
                if (dist === 0) {
                  opacity = 1;
                  scale = 1;
                } else if (dist === 1) {
                  opacity = 0.42;
                  scale = 0.90;
                } else if (dist === 2) {
                  opacity = 0.22;
                  scale = 0.84;
                }

                return (
                  <li key={item.id} role="presentation">
                    <button
                      ref={(el) => (itemRefs.current[i] = el)}
                      type="button"
                      role="tab"
                      id={`exp-tab-${item.id}`}
                      aria-controls={`exp-panel-${item.id}`}
                      aria-selected={isActive}
                      tabIndex={0}
                      className={`exp-item ${isActive ? 'is-active' : ''}`}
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

          {/* Right Column: Details Panel aligned to focus line */}
          <div className="exp-right-col" style={{ paddingTop: `${focusY}px` }}>
            <div
              className="exp-details-panel"
              id={`exp-panel-${activeEntry.id}`}
              role="tabpanel"
              aria-labelledby={`exp-tab-${activeEntry.id}`}
            >
              <div key={activeEntry.id} className="exp-details-card">
                {/* a. Small Category Pill */}
                <span className="exp-pill">{activeEntry.type}</span>

                {/* c. Meta Row */}
                <div className="exp-meta-row">
                  <span>{activeEntry.role}</span>
                  <span className="exp-meta-sep" aria-hidden>
                    /
                  </span>
                  <span>{activeEntry.mode}</span>
                  <span className="exp-meta-sep" aria-hidden>
                    /
                  </span>
                  <span>{activeEntry.date}</span>
                </div>

                {/* d. Description Bullet Points */}
                <ul className="exp-bullets">
                  {activeEntry.bullets.map((bullet, bi) => (
                    <li key={bi} className="exp-bullet-item">
                      <span className="exp-bullet-marker" aria-hidden />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* e. Tech or Skill Tags */}
                <div className="exp-tags">
                  {activeEntry.tags.map((tag, ti) => (
                    <span key={ti} className="exp-tag-chip">
                      {tag}
                    </span>
                  ))}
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
              <div key={item.id} className={`exp-acc-item ${isExpanded ? 'is-open' : ''}`}>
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
                    <span className="exp-pill">{item.type}</span>
                    <div className="exp-meta-row">
                      <span>{item.role}</span>
                      <span className="exp-meta-sep">/</span>
                      <span>{item.mode}</span>
                      <span className="exp-meta-sep">/</span>
                      <span>{item.date}</span>
                    </div>
                    <ul className="exp-bullets">
                      {item.bullets.map((b, bi) => (
                        <li key={bi} className="exp-bullet-item">
                          <span className="exp-bullet-marker" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="exp-tags">
                      {item.tags.map((t, ti) => (
                        <span key={ti} className="exp-tag-chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Counter at bottom left with number roll */}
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
