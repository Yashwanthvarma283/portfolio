import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';

function Digit({ d, delay = 0, armed }) {
  const col = useRef(null);
  useEffect(() => {
    const el = col.current;
    if (!el) return;
    const target = 9 - d;
    if (isStatic()) {
      gsap.set(el, { yPercent: -(target / 11) * 100 });
      return;
    }
    if (!armed) {
      gsap.set(el, { yPercent: 0 });
      return;
    }
    gsap.to(el, {
      yPercent: -(target / 11) * 100,
      duration: 1.4 + delay * 0.12,
      ease: 'power3.out',
      delay: 0.1 + delay * 0.08,
    });
  }, [d, armed, delay]);

  return (
    <span className="ck-digit">
      <div ref={col} className="ck-col">
        {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 9].map((n, i) => (
          <i key={i}>{n}</i>
        ))}
      </div>
    </span>
  );
}

export default function KerbClock({ config }) {
  const root = useRef(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!root.current) return undefined;
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 75%',
      end: 'bottom top',
      onToggle: (s) => {
        if (s.isActive) setArmed(true);
      },
    });
    if (isStatic()) setArmed(true);
    return () => st.kill();
  }, []);

  const units = config?.units || [
    { label: 'CGPA (×10)', value: 94, digits: 2 },
    { label: 'Projects', value: 7, digits: 2 },
    { label: 'Credentials', value: 5, digits: 2 },
    { label: 'Cohort', value: 27, digits: 2 },
  ];

  return (
    <section ref={root} id="clock" data-nav="light" className="clock">
      <div className="container-x ck-in">
        <div className="ck-head" data-reveal>
          <p className="k-eyebrow">{config?.eyebrow || 'Verified Portfolio Telemetry'}</p>
          <h2 className="k-h2">{config?.heading || 'By the numbers'}</h2>
        </div>
        <div className="ck-row" data-hover-demo>
          {units.map((u, gi) => {
            const str = String(u.value ?? 0).padStart(u.digits || 2, '0');
            return (
              <div key={u.label} className="ck-group">
                <div className="ck-digits">
                  {str.split('').map((c, i) => (
                    <Digit key={i} d={+c || 0} delay={gi * 2 + i} armed={armed} />
                  ))}
                </div>
                <span className="ck-label">{u.label}</span>
              </div>
            );
          })}
        </div>
        <p className="ck-note" data-reveal>
          {config?.note}
        </p>
      </div>
    </section>
  );
}
