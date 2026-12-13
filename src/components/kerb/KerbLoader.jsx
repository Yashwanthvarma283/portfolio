import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { kerb, isStatic } from '../../lib/kerbMotion';

const W = 480;
const H = 184;

/**
 * Exact Kerbcode I-code "woven neck label" loader:
 * Stitches YASHWANTH + VARMA RACHARLA · B.E. CS · PORTFOLIO (no photo!)
 * as the % counter climbs 00 -> 100%, then lifts off the top of the screen.
 */
export default function KerbLoader({ name = 'YASHWANTH', sub = 'VARMA RACHARLA · B.E. CS · PORTFOLIO', onComplete }) {
  const root = useRef(null);
  const [gone, setGone] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    if (isStatic()) {
      setGone(true);
      kerb.lift();
      onCompleteRef.current?.();
      return undefined;
    }

    const pct = el.querySelector('[data-pct]');
    const edge = el.querySelector('[data-edge]');
    const wordClip = el.querySelector('[data-wordclip]');
    const needle = el.querySelector('[data-needle]');
    const thread = el.querySelector('[data-thread]');
    const label = el.querySelector('.kl-label');
    const panel = el.querySelector('.kl-bg');

    const t0 = performance.now();
    const MIN = 2100;
    let shown = 0;
    let exiting = false;
    let stitchT = 0;

    const paint = (p) => {
      if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, '0');
      if (edge) edge.style.strokeDasharray = `${p * 1000} 1000`;
      if (wordClip) wordClip.setAttribute('width', String(W * p));
      const x = 28 + (W - 56) * p;
      if (needle) needle.setAttribute('transform', `translate(${x} ${stitchT})`);
      if (thread) thread.setAttribute('x2', String(x));
    };

    const exit = () => {
      if (exiting) return;
      exiting = true;
      shown = 1;
      paint(1);
      gsap
        .timeline()
        .to(label, { scale: 1.04, duration: 0.25, ease: 'power2.out' })
        .add(() => kerb.lift(), '<0.05')
        .to(label, { yPercent: -150, rotate: -4, duration: 0.9, ease: 'power3.in' }, '>')
        .to(panel, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power4.inOut' }, '<0.18')
        .add(() => {
          gsap.ticker.remove(bob);
          setGone(true);
          onCompleteRef.current?.();
        }, '>');
    };

    const bob = (t) => {
      stitchT = Math.sin(t * 14) * 7;
      const elapsed = Math.min(1, (performance.now() - t0) / MIN);
      shown = Math.max(shown, elapsed);
      paint(shown);
      if (shown >= 1 && !exiting) exit();
    };
    gsap.ticker.add(bob);

    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') exit();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      gsap.ticker.remove(bob);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} data-loader className="kl" aria-label="Loading portfolio">
      <div className="kl-bg" />
      <div className="kl-label">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <defs>
            <clipPath id="kl-wc">
              <rect data-wordclip x="0" y="0" width="0" height={H} />
            </clipPath>
            <pattern id="kl-weave" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#EBE6D6" />
              <path d="M0 3H6M3 0V6" stroke="#D8D2BF" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width={W} height={H} fill="url(#kl-weave)" />
          <rect
            x="14"
            y="14"
            width={W - 28}
            height={H - 28}
            fill="none"
            stroke="#B8B19B"
            strokeWidth="2"
            strokeDasharray="7 6"
            opacity=".55"
          />
          <rect
            data-edge
            x="14"
            y="14"
            width={W - 28}
            height={H - 28}
            fill="none"
            stroke="#0E0F11"
            strokeWidth="2.4"
            strokeDasharray="0 1000"
            pathLength="1000"
          />
          <g clipPath="url(#kl-wc)">
            <text x={W / 2} y="86" textAnchor="middle" className="kl-word">
              {name}
            </text>
            <text x={W / 2} y="118" textAnchor="middle" className="kl-sub">
              {sub}
            </text>
          </g>
          <line x1="28" y1="144" x2="28" y2="144" data-thread stroke="#EC6A2C" strokeWidth="2" strokeDasharray="5 4" />
          <g data-needle transform="translate(28 144)">
            <path d="M-2 -26 L2 -26 L1 12 L-1 12 Z" fill="#8f9399" />
            <ellipse cx="0" cy="-20" rx="1.1" ry="3" fill="#EBE6D6" />
          </g>
        </svg>
        <div className="kl-pct">
          <b data-pct>00</b>
          <i>%</i>
        </div>
      </div>
    </div>
  );
}
