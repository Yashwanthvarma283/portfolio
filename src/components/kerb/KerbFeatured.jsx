import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { tick, isStatic, lenisVelocity, watchVisible } from '../../lib/kerbMotion';

export default function KerbFeatured({ config }) {
  const baseCards = config?.cards || [];
  const root = useRef(null);
  const track = useRef(null);
  const s = useRef({ x: 0, hover: false, vis: false });

  useEffect(() => {
    if (isStatic() || !root.current || !track.current || !baseCards.length) return undefined;
    const tr = track.current;
    const off = watchVisible(root.current, (v) => (s.current.vis = v));
    const t = tick((dt) => {
      if (!s.current.vis) return;
      const half = tr.scrollWidth / 2;
      if (!half) return;
      const sp = s.current.hover ? 0 : 70 + Math.abs(lenisVelocity()) * 28;
      s.current.x = (s.current.x - sp * dt) % half;
      tr.style.transform = `translateX(${s.current.x.toFixed(1)}px)`;
    });
    const stamps = root.current.querySelectorAll('.fe-stamp');
    gsap.set(stamps, { opacity: 0, scale: 2.4, rotate: -22 });
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 70%',
      end: 'bottom 10%',
      onEnter: () =>
        gsap.to(stamps, { opacity: 1, scale: 1, rotate: -8, duration: 0.45, ease: 'power4.in', stagger: 0.08, overwrite: true }),
      onEnterBack: () =>
        gsap.to(stamps, { opacity: 1, scale: 1, rotate: -8, duration: 0.45, ease: 'power4.in', stagger: 0.08, overwrite: true }),
      onLeave: () => gsap.set(stamps, { opacity: 0, scale: 2.4, rotate: -22 }),
      onLeaveBack: () => gsap.set(stamps, { opacity: 0, scale: 2.4, rotate: -22 }),
    });
    return () => {
      off();
      t();
      st.kill();
    };
  }, [baseCards.length]);

  if (!baseCards.length) return null;
  const cards = [...baseCards, ...baseCards];

  return (
    <section ref={root} id="featured" data-nav="dark" className="featured">
      <div className="container-x fe-head">
        <p className="k-eyebrow">{config?.eyebrow || 'Honours & Shipped Work'}</p>
        <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
          {config?.heading || 'Proven.\nVerified.'}
        </h2>
      </div>
      <div
        className="fe-rail"
        onMouseEnter={() => (s.current.hover = true)}
        onMouseLeave={() => (s.current.hover = false)}
      >
        <div ref={track} className="fe-track">
          {cards.map((c, i) => (
            <a
              key={i}
              href={c.href || '#join'}
              target={c.href?.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="fe-card"
              data-cursor="Verify"
            >
              <div className="fe-img">
                <img src={c.img} alt={c.name} />
                <span className="fe-stamp">{c.stamp || 'VERIFIED'}</span>
              </div>
              <p>{c.drop}</p>
              <h3>{c.name}</h3>
              <em>{c.meta}</em>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
