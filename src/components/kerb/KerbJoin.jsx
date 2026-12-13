import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';
import { bumpGlobalVisitCount, bumpLocalVisitCount } from '../../lib/visitCounter';
import { buildGmailComposeUrl } from '../../lib/mail';

/**
 * Strictly identical "Join the line" (Join.tsx) from Day-20 Kerbcode:
 * Orange section + serrated printed queue ticket + barcode, adapted for "Mail Me / Direct Dispatch".
 */
export default function KerbJoin({ config, targetEmail = 'yashwanthvarmar@gmail.com', personaName = 'VISITOR' }) {
  const root = useRef(null);
  const num = useRef(null);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');

  const lines = config?.ticketLines || [
    'YASHWANTH VARMA · PORTFOLIO',
    '---------------------------',
    `PROFILE ........ ${personaName.toUpperCase()}`,
    'ROLE ........... SWE / BACKEND',
    'STATUS ......... OPEN TO WORK',
    'DIRECT ......... YASHWANTHVARMAR',
    '---------------------------',
  ];
  const baseNum = config?.queueNum ?? 0;
  const counterKey = personaName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const [targetNum, setTargetNum] = useState(() => bumpLocalVisitCount(counterKey, baseNum));

  useEffect(() => {
    let alive = true;
    bumpGlobalVisitCount(counterKey, baseNum).then((val) => {
      if (alive && typeof val === 'number') setTargetNum(val);
    });
    return () => {
      alive = false;
    };
  }, [counterKey, baseNum]);

  useEffect(() => {
    if (!root.current || !num.current) return undefined;
    const lineEls = root.current.querySelectorAll('.jn-line');
    const ticket = root.current.querySelector('.jn-ticket');
    if (isStatic()) {
      num.current.textContent = targetNum.toLocaleString('en-IN');
      return undefined;
    }
    const o = { n: 0 };
    gsap.set(lineEls, { clipPath: 'inset(0 100% 0 0)', opacity: 1 });
    gsap.set(ticket, { yPercent: -4 });
    const tl = gsap
      .timeline({ paused: true })
      .to(ticket, { yPercent: 0, duration: 0.6, ease: 'power3.out' })
      .to(lineEls, { clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'steps(14)', stagger: 0.22 }, 0.2)
      .to(
        o,
        {
          n: targetNum,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            if (num.current) num.current.textContent = Math.round(o.n).toLocaleString('en-IN');
          },
        },
        '>-0.2'
      );
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 60%',
      end: 'bottom 10%',
      onEnter: () => tl.play(0),
      onEnterBack: () => tl.play(0),
      onLeave: () => tl.pause(0),
      onLeaveBack: () => tl.pause(0),
    });
    return () => {
      st.kill();
      tl.kill();
    };
  }, [targetNum]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    const subject = `[Portfolio · ${personaName}] Direct Dispatch from ${email}`;
    const body = `Hi Yashwanth,\n\nI viewed your portfolio as [${personaName}]. Let's connect!\n\nFrom: ${email}`;
    const gmailUrl = buildGmailComposeUrl({ to: targetEmail, subject, body });
    const win = window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    if (!win) window.location.href = gmailUrl;
  };

  return (
    <section ref={root} id="join" data-nav="light" className="join">
      <div className="container-x jn-in">
        <div className="jn-copy">
          <p className="k-eyebrow">{config?.eyebrow || 'Mail Me · Direct Dispatch'}</p>
          <h2 className="k-h2" style={{ whiteSpace: 'pre-line' }}>
            {config?.heading || 'Join the\nline'}
          </h2>
          <p className="jn-sub">
            {config?.sub || 'Drop your email below to open a direct dispatch to Yashwanth Varma Racharla. One email, zero friction.'}
          </p>
          <form className="jn-form" onSubmit={handleSubmit}>
            <label className="jn-field">
              <input
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email"
              />
              <i />
            </label>
            <button type="submit" className="jn-btn" data-cursor="Mail" data-hover-demo>
              <span>{sent ? config?.sentLabel || "You're in line ✓" : config?.btnLabel || 'Join the list'}</span>
            </button>
          </form>
        </div>
        <div className="jn-ticket" aria-label="Queue ticket">
          <div className="jn-tape" aria-hidden />
          <div className="jn-pre">
            {lines.map((l, i) => (
              <span key={i} className="jn-line">
                {l}
              </span>
            ))}
            <span className="jn-line jn-big">
              YOU ARE # <b ref={num}>{targetNum.toLocaleString('en-IN')}</b>
            </span>
            <span className="jn-line">{config?.queueSub || 'IN LINE · DIRECT INBOX'}</span>
          </div>
          <div className="jn-bars" aria-hidden />
        </div>
      </div>
    </section>
  );
}
