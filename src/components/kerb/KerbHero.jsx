import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { onKerbLift, usePinProgress, isStatic, tick } from '../../lib/kerbMotion';

export default function KerbHero({ config }) {
  const outer = useRef(null);
  const disc = useRef(null);
  const wl = useRef(null);
  const wr = useRef(null);
  const copy = useRef(null);
  const sp = useRef(0);

  usePinProgress(
    outer,
    (p) => {
      sp.current = p;
      if (wl.current) gsap.set(wl.current, { x: -p * 260 });
      if (wr.current) gsap.set(wr.current, { x: p * 260 });
      if (wl.current?.parentElement) {
        wl.current.parentElement.style.opacity = String(1 - Math.min(1, Math.max(0, (p - 0.6) / 0.35)));
      }
      if (copy.current) gsap.set(copy.current, { opacity: 1 - p * 1.6 });
    },
    0
  );

  useEffect(() => {
    if (isStatic() || !disc.current) return undefined;
    const el = disc.current;
    return tick((_, t) => {
      el.style.transform = `rotate(${t * 6 + sp.current * 200}deg)`;
    });
  }, []);

  useEffect(() => {
    if (isStatic() || !outer.current) return undefined;
    return onKerbLift(() => {
      if (!outer.current) return;
      const q = (s) => outer.current.querySelectorAll(s);
      gsap.fromTo(
        q('.hero-word span'),
        { yPercent: 40, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.2, ease: 'power4.out', stagger: 0.12 }
      );
      gsap.fromTo(
        q('.hero-disc'),
        { scale: 0.6, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo(
        q('.hero-fade'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.45 }
      );
    });
  }, []);

  return (
    <section ref={outer} id="hero" data-nav="light" className="pin hero">
      <div className="pin-in">
        <svg ref={disc} className="hero-disc" viewBox="-100 -100 200 200" aria-hidden>
          <path d="M0 0 L0 -100 A100 100 0 1 1 -100 0 Z" fill="#A49A74" />
          <path
            d="M0 0 L-100 0 A100 100 0 0 1 0 -100 Z"
            fill="none"
            stroke="#0E0F11"
            strokeWidth="1.5"
            strokeDasharray="3 5"
            transform="translate(-7 -7)"
          />
        </svg>

        <div className="hero-word" aria-hidden>
          <div ref={wl} className="hero-word-left">
            <span className="hero-word-top">{config?.wordTop || 'Racharla'}</span>
            <span className="hero-word-main">{config?.wordLeft || 'YASHWANTH'}</span>
          </div>
          <span ref={wr} className="hero-word-main">{config?.wordRight || 'VARMA'}</span>
        </div>

        <div ref={copy} className="hero-copy hero-fade">
          <div className="k-eyebrow-stack">
            {Array.isArray(config?.eyebrow) ? (
              config.eyebrow.map((line, i) => (
                <p key={i} className="k-eyebrow">{line}</p>
              ))
            ) : typeof config?.eyebrow === 'string' && config.eyebrow.includes('\n') ? (
              config.eyebrow.split('\n').map((line, i) => (
                <p key={i} className="k-eyebrow">{line}</p>
              ))
            ) : (
              <p className="k-eyebrow">{config?.eyebrow || 'Yashwanth Varma Racharla'}</p>
            )}
          </div>
          <p className="hero-lede">{config?.lede || 'Backend engineer building scalable systems with Java, Spring Boot & PostgreSQL. 9.4 CGPA'}</p>
          <p className="hero-hint">
            <i /> Scroll
          </p>
        </div>
      </div>
    </section>
  );
}
