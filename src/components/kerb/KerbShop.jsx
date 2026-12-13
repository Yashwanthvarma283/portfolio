import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';

export default function KerbShop({ config }) {
  const tiles = config?.tiles || [];
  const root = useRef(null);
  const head = useRef(null);

  useEffect(() => {
    if (isStatic() || !head.current) return undefined;
    const st = ScrollTrigger.create({
      trigger: head.current,
      start: 'top top+=130',
      end: 'bottom top+=40',
      scrub: true,
      onUpdate: (self) => {
        if (head.current) head.current.style.opacity = String(1 - self.progress);
      },
      onRefresh: (self) => {
        if (head.current) head.current.style.opacity = String(1 - self.progress);
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (isStatic() || !root.current) return undefined;
    const els = Array.from(root.current.querySelectorAll('.sh-tile'));
    const order = els.map((_, i) => (i % 4) + Math.floor(i / 4));
    gsap.set(els, { opacity: 0, scale: 0.78, y: 40 });
    const play = () =>
      gsap.to(els, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.8,
        ease: 'back.out(1.5)',
        delay: (i) => order[i] * 0.09,
        overwrite: true,
      });
    const out = () => gsap.to(els, { opacity: 0, scale: 0.78, y: 40, duration: 0.35, overwrite: true });
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 65%',
      end: 'bottom 15%',
      onEnter: play,
      onEnterBack: play,
      onLeaveBack: out,
      onLeave: out,
    });
    return () => st.kill();
  }, [tiles.length]);

  return (
    <section ref={root} id="shop" data-nav="light" className="shop">
      <div className="container-x">
        <div ref={head} className="sh-head">
          <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
            {config?.heading || 'The full\ndrop'}
          </h2>
          <p>{config?.sub}</p>
        </div>
        <div className="sh-grid">
          {tiles.map((s, i) => (
            <a
              key={s.name + i}
              href={s.href || '#join'}
              target={s.href?.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="sh-tile"
              data-cursor="Open"
            >
              <div className="sh-img">
                <img src={s.front} alt={`${s.name}, ${s.sub}`} />
                {s.back && <img className="b" src={s.back} alt="" aria-hidden />}
              </div>
              <h3>{s.name}</h3>
              <p>{s.sub}</p>
              <div className="sh-mrp">
                <span>{s.meta}</span>
                <i>↗</i>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
