import { useRef, useState } from 'react';
import { usePinProgress, seg, smooth, lerp } from '../../lib/kerbMotion';

const PILE = [
  [-14, 6, -9],
  [10, -8, 5],
  [0, 14, -2],
];

export default function KerbLooks({ config }) {
  const groups = config?.groups || [];
  const outer = useRef(null);
  const els = useRef([]);
  const [look, setLook] = useState(0);
  const last = useRef(0);

  usePinProgress(
    outer,
    (p) => {
      const a = smooth(seg(p, 0.02, 0.3)) - smooth(seg(p, 0.46, 0.58));
      const b = smooth(seg(p, 0.62, 0.88));
      const spread = typeof window !== 'undefined' && window.innerWidth < 768 ? 0.36 : 1;
      groups.forEach((lk, li) => {
        const v = li === 0 ? a : b;
        (lk.pieces || []).forEach((pc, pi) => {
          const el = els.current[li * 3 + pi];
          if (!el) return;
          const [rawX, rawY, r] = (pc.look || '0,0,0').split(',').map(Number);
          const x = rawX * spread;
          const y = rawY * spread;
          const [px, py, pr] = PILE[pi % PILE.length];
          el.style.transform = `translate(${lerp(px, x, v).toFixed(1)}px, ${lerp(py, y, v).toFixed(1)}px) rotate(${lerp(pr, r, v).toFixed(2)}deg)`;
          el.style.opacity = li === 0 ? (p > 0.55 ? '0' : '1') : v > 0.001 ? '1' : '0';
          el.style.zIndex = String(v > 0.02 ? 5 + pi : 1 + pi);
          el.style.pointerEvents = v > 0.9 ? 'auto' : 'none';
        });
      });
      const nl = p > 0.54 ? 1 : 0;
      if (nl !== last.current) {
        last.current = nl;
        setLook(nl);
      }
    },
    1
  );

  if (!groups.length) return null;

  return (
    <section ref={outer} id="looks" data-nav="dark" className="pin looks" style={{ '--pin': '300vh' }}>
      <div className="pin-in">
        <div className="lk-head">
          <p className="k-eyebrow">{config?.eyebrow || 'Curated Stack'}</p>
          <h2 className="k-h2" key={look}>
            {groups[look]?.name}
          </h2>
          <p className="lk-sub">
            {look + 1} / {groups.length} · {config?.subSuffix || 'three pillars, one system'}
          </p>
        </div>
        <div className="lk-board">
          {groups.map((lk, li) =>
            (lk.pieces || []).map((pc, pi) => (
              <figure
                key={`${li}-${pc.id || pi}`}
                ref={(n) => {
                  els.current[li * 3 + pi] = n;
                }}
                className="lk-piece"
                data-look={pc.look}
              >
                <img src={pc.img} alt={pc.name} />
                <figcaption>
                  <b>{pc.name}</b>
                  <em>{pc.meta}</em>
                </figcaption>
              </figure>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
