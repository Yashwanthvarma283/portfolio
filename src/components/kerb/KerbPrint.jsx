import { useRef, useState } from 'react';
import { usePinProgress, seg, pad2 } from '../../lib/kerbMotion';

const VB = { w: 400, h: 230 };
const CHEST = { x: 0.14, y: 0.25, w: 0.72, h: 0.34 };

export default function KerbPrint({ config }) {
  const steps = config?.steps || [];
  const outer = useRef(null);
  const svg = useRef(null);
  const blade = useRef(null);
  const [step, setStep] = useState(0);
  const last = useRef(-1);

  usePinProgress(
    outer,
    (p) => {
      const root = svg.current;
      const b = blade.current;
      if (!root || !b) return;
      const passes = [0, 1, 2, 3].map((i) => seg(p, 0.06 + i * 0.22, 0.06 + i * 0.22 + 0.2));
      passes.forEach((q, i) => {
        const r = root.querySelector(`#kp-clip${i} rect`);
        if (!r) return;
        const w = VB.w * q;
        r.setAttribute('x', String(i % 2 === 0 ? 0 : VB.w - w));
        r.setAttribute('width', String(w));
      });
      let act = passes.findIndex((q) => q > 0 && q < 1);
      if (act === -1) {
        const done = passes.filter((q) => q >= 1).length;
        act = Math.max(0, Math.min(3, done === 0 ? 0 : done - 1));
        const x = done === 0 ? 0 : act % 2 === 0 ? 1 : 0;
        b.style.opacity = '0';
        b.style.transform = `translateX(${x * 100}%)`;
        b.style.left = `${x * 100}%`;
      } else {
        const q = passes[act];
        const x = act % 2 === 0 ? q : 1 - q;
        b.style.opacity = '1';
        b.style.left = `${x * 100}%`;
        b.style.transform = 'translateX(-50%)';
        b.style.setProperty('--tilt', act % 2 === 0 ? '-8deg' : '8deg');
        b.style.setProperty('--ink', steps[act]?.ink || '#EC6A2C');
      }
      const s = Math.min(3, Math.floor(p * 4.2));
      if (s !== last.current) {
        last.current = s;
        setStep(s);
      }
    },
    1
  );

  return (
    <section ref={outer} id="print" data-nav="light" className="pin print" style={{ '--pin': '400vh' }}>
      <div className="pin-in">
        <div className="pr-left">
          <p className="k-eyebrow">{config?.eyebrow || 'The Signature · 4-Pass Architecture'}</p>
          <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
            {config?.heading || 'Pull\nthe print'}
          </h2>
          <ol className="pr-steps">
            {steps.map((s, i) => (
              <li key={s.t} className={i === step ? 'on' : ''}>
                <span>{pad2(i + 1)}</span>
                <div>
                  <b>{s.t}</b>
                  <p>{s.s}</p>
                </div>
                <i className="pr-sw" style={{ background: s.ink }} title={s.name} />
              </li>
            ))}
          </ol>
        </div>

        <div className="pr-right">
          <div className="pr-garment">
            <img src={config?.garmentImg} alt="Architecture Screen Print Board" />
            <div
              className="pr-chest"
              style={{
                left: `${CHEST.x * 100}%`,
                top: `${CHEST.y * 100}%`,
                width: `${CHEST.w * 100}%`,
                height: `${CHEST.h * 100}%`,
                background: 'rgba(14,15,17,0.92)',
                border: '2px solid #EC6A2C',
              }}
            >
              <svg ref={svg} viewBox={`0 0 ${VB.w} ${VB.h}`} aria-label="Printed architecture graphic">
                <defs>
                  {[0, 1, 2, 3].map((i) => (
                    <clipPath key={i} id={`kp-clip${i}`}>
                      <rect x="0" y="0" width="0" height={VB.h} />
                    </clipPath>
                  ))}
                </defs>
                <g clipPath="url(#kp-clip0)">
                  <text x="22" y="108" className="pr-t1">
                    {config?.boardTop || 'SPRING'}
                  </text>
                </g>
                <g clipPath="url(#kp-clip1)">
                  <path d="M336 78 V42 A20 20 0 0 1 376 42 V78 Z" fill="#EC6A2C" />
                  <circle cx="364" cy="162" r="12" fill="#EC6A2C" />
                </g>
                <g clipPath="url(#kp-clip2)">
                  <text x="200" y="170" textAnchor="middle" className="pr-t2">
                    {config?.boardMid || 'JAVA 21'}
                  </text>
                </g>
                <g clipPath="url(#kp-clip3)">
                  <path d="M24 192H376" stroke="#F6F6F4" strokeWidth="2" strokeDasharray="6 6" />
                  <text x="200" y="214" textAnchor="middle" className="pr-t3">
                    {config?.boardBot || 'CONTROLLER · SERVICE · JPA'}
                  </text>
                </g>
              </svg>
              <div ref={blade} className="pr-blade" aria-hidden>
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
