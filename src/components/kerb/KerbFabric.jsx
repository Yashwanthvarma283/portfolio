import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';

export default function KerbFabric({ config }) {
  const callouts = config?.callouts || [];
  const root = useRef(null);
  const img = useRef(null);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    if (!root.current || isStatic()) return undefined;
    const lines = root.current.querySelectorAll('.fb-line');
    const dots = root.current.querySelectorAll('.fb-dot');
    const labs = root.current.querySelectorAll('.fb-lab');
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set([dots, labs], { opacity: 0 });
    gsap.set(labs, { x: (i) => (callouts[i]?.side === 'l' ? -16 : 16) });
    const tl = gsap
      .timeline({ paused: true })
      .to(dots, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.15, ease: 'back.out(3)' })
      .to(lines, { strokeDashoffset: 0, duration: 0.9, stagger: 0.15, ease: 'power2.inOut' }, 0.1)
      .to(labs, { opacity: 1, x: 0, duration: 0.5, stagger: 0.15, ease: 'power3.out' }, 0.55);

    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 55%',
      end: 'bottom 30%',
      onEnter: () => tl.play(),
      onEnterBack: () => tl.play(),
      onLeave: () => tl.pause(0),
      onLeaveBack: () => tl.pause(0),
    });
    return () => {
      st.kill();
      tl.kill();
    };
  }, [callouts.length]);

  useEffect(() => {
    const el = img.current;
    if (!el) return;
    const z = callouts.find((f) => f.id === zoom);
    gsap.to(el, {
      scale: z ? 1.55 : 1,
      transformOrigin: z ? `${z.x * 100}% ${z.y * 100}%` : '50% 50%',
      duration: 0.8,
      ease: 'power3.out',
    });
  }, [zoom, callouts]);

  return (
    <section ref={root} id="fabric" data-nav="light" className="fabric">
      <div className="container-x fb-in">
        <div className="fb-head">
          <p className="k-eyebrow">{config?.eyebrow || 'Built heavy'}</p>
          <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
            {config?.heading || 'Clean code.\nNo shortcuts.'}
          </h2>
        </div>
        <div className="fb-fig">
          <div className="fb-img">
            <div ref={img} className="fb-zoom">
              <img src={config?.image} alt="System Architecture Blueprint" />
            </div>
          </div>
          <svg className="fb-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {callouts.map((f) => {
              const lx = f.side === 'l' ? -6 : 106;
              const ly = f.y * 100;
              return (
                <path
                  key={f.id}
                  className="fb-line"
                  pathLength={1}
                  d={`M${f.x * 100} ${f.y * 100} L${f.side === 'l' ? 6 : 94} ${ly} L${lx} ${ly}`}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          {callouts.map((f) => (
            <span
              key={f.id}
              className="fb-dot"
              style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}
              aria-hidden
            />
          ))}
          {callouts.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`fb-lab ${f.side}`}
              style={{ top: `${f.y * 100}%` }}
              data-cursor="Zoom"
              onMouseEnter={() => setZoom(f.id)}
              onMouseLeave={() => setZoom(null)}
              onClick={() => setZoom((z) => (z === f.id ? null : f.id))}
              onFocus={() => setZoom(f.id)}
              onBlur={() => setZoom(null)}
            >
              <b>{f.label}</b>
              <em>{f.sub}</em>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
