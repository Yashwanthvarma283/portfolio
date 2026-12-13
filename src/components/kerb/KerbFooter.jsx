import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic } from '../../lib/kerbMotion';
import { useProfile } from '../../context/ProfileContext';
import { buildGmailComposeUrl } from '../../lib/mail';

export default function KerbFooter({ data, navItems = [], personaLabel = '', onReplayLoader }) {
  const { switchProfile } = useProfile();
  const root = useRef(null);
  const word = useRef(null);

  useEffect(() => {
    if (isStatic() || !root.current || !word.current) return undefined;
    const letters = word.current.querySelectorAll('span');
    gsap.set(letters, { yPercent: 110 });
    const st1 = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 85%',
      end: 'bottom bottom',
      onEnter: () => gsap.to(letters, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06, overwrite: true }),
      onEnterBack: () => gsap.to(letters, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06, overwrite: true }),
      onLeaveBack: () => gsap.to(letters, { yPercent: 110, duration: 0.4, overwrite: true }),
    });
    const st2 = ScrollTrigger.create({
      trigger: root.current,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (s) => {
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        gsap.set(word.current, { x: isMobile ? 0 : (1 - s.progress) * -120 });
      },
    });
    return () => {
      st1.kill();
      st2.kill();
    };
  }, []);

  const wordText = (data?.firstName || 'YASHWANTH').toUpperCase();

  return (
    <footer ref={root} id="footer" data-nav="dark" className="k-footer">
      <div className="container-x kf-top">
        <div className="kf-col">
          <h4>{personaLabel || 'Portfolio'}</h4>
          <p>
            {data?.name} — {data?.role}. {data?.education?.degree} ({data?.education?.cgpa} CGPA) at {data?.education?.institution}.
          </p>
        </div>
        <div className="kf-col">
          <h4>Go to</h4>
          {navItems.map((n) => (
            <a key={n.href} href={n.href} className="kf-link">
              {n.label}
            </a>
          ))}
          <button type="button" onClick={switchProfile} className="kf-link">
            Switch Profile ⇄
          </button>
          {onReplayLoader && (
            <button type="button" onClick={onReplayLoader} className="kf-link">
              Replay Stitch Intro ↺
            </button>
          )}
        </div>
        <div className="kf-col">
          <h4>Connect & Verify</h4>
          <a className="kf-link" href={data?.github || 'https://github.com/Yashwanthvarma283'} target="_blank" rel="noreferrer">
            GitHub (@{data?.githubHandle || 'Yashwanthvarma283'})
          </a>
          <a className="kf-link" href={data?.linkedin || 'https://linkedin.com/in/yashwanthvarmaracharla'} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a
            className="kf-link"
            href={buildGmailComposeUrl({ to: data?.email || 'yashwanthvarmar@gmail.com' })}
            target="_blank"
            rel="noreferrer"
          >
            {data?.email || 'yashwanthvarmar@gmail.com'}
          </a>
          <a className="kf-link" href={data?.resumeUrl || '/resume.pdf'} download>
            Download Resume (PDF)
          </a>
        </div>
      </div>
      <div ref={word} className="kf-word" aria-hidden>
        {wordText.split('').map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      <p className="kf-note container-x">
        {data?.name} · {data?.tagline} · {data?.location || 'Chennai, India'}
      </p>
    </footer>
  );
}
