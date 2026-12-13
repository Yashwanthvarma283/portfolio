import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';

export default function KerbFit({ config }) {
  const tabs = config?.tabs || [];
  const root = useRef(null);
  const [tabIdx, setTabIdx] = useState(0);
  const [seen, setSeen] = useState(false);
  const hl = useRef(null);
  const chips = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (isStatic()) {
      setSeen(true);
      return undefined;
    }
    if (!root.current) return undefined;
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 60%',
      end: 'bottom 20%',
      onEnter: () => setSeen(true),
      onEnterBack: () => setSeen(true),
      onLeave: () => setSeen(false),
      onLeaveBack: () => setSeen(false),
    });
    return () => st.kill();
  }, []);

  const activeTab = tabs[tabIdx] || tabs[0];
  const rows = activeTab?.rows || [];

  useEffect(() => {
    const el = root.current;
    if (!el || !rows.length) return;
    rows.forEach(({ k, value }) => {
      const bar = el.querySelector(`[data-bar="${k}"]`);
      const num = el.querySelector(`[data-fit-num="${k}"]`);
      if (!bar || !num) return;
      const target = seen ? value : 0;
      if (isStatic()) {
        bar.style.width = `${Math.min(100, target)}%`;
        num.textContent = String(value);
        return;
      }
      const o = { n: +num.textContent || 0 };
      gsap.to(bar, {
        width: `${Math.min(100, target)}%`,
        duration: first.current ? 1.4 : 0.9,
        ease: 'power3.out',
        overwrite: true,
      });
      gsap.to(o, {
        n: target,
        duration: first.current ? 1.4 : 0.9,
        ease: 'power3.out',
        onUpdate: () => {
          num.textContent = String(Math.round(o.n));
        },
      });
    });
    if (seen) first.current = false;
  }, [tabIdx, seen, rows]);

  useEffect(() => {
    if (!chips.current || !hl.current) return;
    const c = chips.current.querySelector(`[data-s="${tabIdx}"]`);
    if (c) {
      gsap.to(hl.current, {
        x: c.offsetLeft,
        width: c.offsetWidth,
        duration: isStatic() ? 0 : 0.45,
        ease: 'power3.out',
      });
    }
  }, [tabIdx]);

  if (!tabs.length) return null;

  return (
    <section ref={root} id="fit" data-nav="light" className="fit">
      <div className="container-x ft-in">
        <div className="ft-pic" data-reveal>
          <img src={config?.image} alt="Skills and Proficiency Matrix" />
        </div>
        <div className="ft-body">
          <p className="k-eyebrow">{config?.eyebrow || 'Skills & Readiness Matrix'}</p>
          <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
            {config?.heading || 'Engineered,\nby design'}
          </h2>
          <div ref={chips} className="ft-chips">
            <span ref={hl} className="ft-hl" />
            {tabs.map((t, i) => (
              <button
                key={t.key}
                type="button"
                data-s={i}
                className={i === tabIdx ? 'on' : ''}
                onClick={() => setTabIdx(i)}
              >
                {t.key}
              </button>
            ))}
          </div>
          <div className="ft-rows">
            {rows.map(({ k, label }) => (
              <div key={k} className="ft-row">
                <span>{label}</span>
                <div className="ft-track">
                  <i data-bar={k} />
                </div>
                <b>
                  <em data-fit-num={k}>0</em> {config?.unit || '%'}
                </b>
              </div>
            ))}
          </div>
          <p className="ft-note">{config?.note}</p>
        </div>
      </div>
    </section>
  );
}
