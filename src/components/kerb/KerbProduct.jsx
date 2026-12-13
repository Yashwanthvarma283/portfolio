import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { isStatic, tick } from '../../lib/kerbMotion';

export default function KerbProduct({ config }) {
  const items = config?.items || [];
  const chipsList = config?.chips || [
    { label: 'LIVE', detail: 'Open the live deployed application.' },
    { label: 'GITHUB', detail: 'Inspect the source repository on GitHub.' },
    { label: 'STACK', detail: 'Java 21, Spring Boot 3, PostgreSQL, React, TypeScript, GSAP.' },
    { label: 'COLLAB', detail: 'Open to engineering collaborations and hackathons.' },
  ];
  const alsoList = config?.also || [];

  const root = useRef(null);
  const [ci, setCi] = useState(0);
  const [chipIdx, setChipIdx] = useState(0);
  const [fav, setFav] = useState(false);
  const [open, setOpen] = useState(0);
  const [added, setAdded] = useState(false);

  const imgA = useRef(null);
  const imgB = useRef(null);
  const front = useRef('a');
  const cur = useRef(0);
  const mesh = useRef(null);
  const chipHl = useRef(null);
  const chips = useRef(null);
  const btn = useRef(null);
  const heart = useRef(null);

  useEffect(() => {
    if (isStatic() || !root.current) return undefined;
    const groups = root.current.querySelectorAll('[data-grp]');
    gsap.set(groups, { y: 50, opacity: 0, filter: 'blur(10px)' });
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 62%',
      end: 'bottom top',
      onToggle: (s) => {
        gsap.to(
          groups,
          s.isActive
            ? { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: 0.1, overwrite: true }
            : { y: 50, opacity: 0, filter: 'blur(10px)', duration: 0.5, overwrite: true, stagger: 0.03 }
        );
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (imgB.current) gsap.set(imgB.current, { xPercent: 100 });
  }, []);

  useEffect(() => {
    if (isStatic() || !mesh.current) return undefined;
    const el = mesh.current;
    return tick((_, t) => {
      el.style.backgroundPosition = `${t * 6}px ${t * 4}px, ${t * 6}px ${t * 4}px`;
    });
  }, []);

  const swap = (i) => {
    if (!items[i] || i === cur.current || !imgA.current || !imgB.current) return;
    const from = front.current === 'a' ? imgA.current : imgB.current;
    const to = front.current === 'a' ? imgB.current : imgA.current;
    front.current = front.current === 'a' ? 'b' : 'a';
    const dir = i > cur.current ? 1 : -1;
    cur.current = i;
    setCi(i);
    to.src = items[i].front;
    if (isStatic()) {
      gsap.set(to, { xPercent: 0, opacity: 1 });
      gsap.set(from, { xPercent: 100, opacity: 0 });
      return;
    }
    gsap.killTweensOf([from, to]);
    gsap.fromTo(to, { xPercent: 100 * dir, opacity: 1 }, { xPercent: 0, duration: 0.7, ease: 'power4.inOut' });
    gsap.fromTo(from, { xPercent: 0 }, { xPercent: -100 * dir, duration: 0.7, ease: 'power4.inOut' });
  };

  const placeHl = (i) => {
    if (!chips.current || !chipHl.current) return;
    const c = chips.current.children[i + 1];
    if (c) {
      gsap.to(chipHl.current, {
        x: c.offsetLeft,
        width: c.offsetWidth,
        duration: isStatic() ? 0 : 0.45,
        ease: 'power3.out',
      });
    }
  };

  useEffect(() => {
    placeHl(chipIdx);
  }, [chipIdx]);

  useEffect(() => {
    const f = () => placeHl(chipIdx);
    document.fonts?.ready?.then(f);
  }, []); // eslint-disable-line

  const pop = () => {
    setFav((v) => !v);
    if (!isStatic() && heart.current) {
      gsap.fromTo(heart.current, { scale: 0.5 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,0.4)' });
    }
  };

  const currentItem = items[ci] || items[0];
  if (!currentItem) return null;

  const add = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
    const bag = document.querySelector('[data-bag]');
    const targetUrl = currentItem.live || currentItem.repo;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    if (isStatic() || !bag || !btn.current) {
      window.dispatchEvent(new Event('kerb:bag'));
      return;
    }
    const a = btn.current.getBoundingClientRect();
    const b = bag.getBoundingClientRect();
    const tok = document.createElement('div');
    tok.className = 'k-token';
    Object.assign(tok.style, {
      left: a.left + a.width / 2 - 14 + 'px',
      top: a.top + a.height / 2 - 14 + 'px',
    });
    document.body.appendChild(tok);
    gsap
      .timeline({
        onComplete: () => {
          tok.remove();
          window.dispatchEvent(new Event('kerb:bag'));
        },
      })
      .to(tok, { y: -60, scale: 1.25, duration: 0.3, ease: 'power2.out' })
      .to(tok, {
        x: b.left + b.width / 2 - 14 - (a.left + a.width / 2 - 14),
        y: b.top + b.height / 2 - 14 - (a.top + a.height / 2 - 14),
        scale: 0.5,
        duration: 0.8,
        ease: 'power3.in',
      });
  };

  return (
    <section ref={root} id="product" data-nav="light" className="product">
      <div ref={mesh} className="pd-mesh" aria-hidden />
      <div className="container-x pd-in">
        <div className="pd-cols">
          <div className="pd-left">
            <p className="k-eyebrow" data-grp>
              {currentItem.eyebrow || config?.eyebrow}
            </p>
            <h2 className="k-h2" data-grp>
              {currentItem.name}
            </h2>
            <div className="pd-price" data-grp>
              <b>{currentItem.pillMain}</b>
              <em>{currentItem.pillSub}</em>
            </div>
            <div className="pd-acc" data-grp>
              {(currentItem.accordions || []).map(([t, b], i) => (
                <div key={t} className={`pd-acc-i ${open === i ? 'on' : ''}`}>
                  <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                    {t}
                    <i />
                  </button>
                  <div className="pd-acc-b">
                    <p>{b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pd-mid" data-grp>
            <div className="pd-stage">
              <img ref={imgA} src={items[0]?.front} alt={currentItem.name} />
              <img ref={imgB} src={items[0]?.front} alt="" aria-hidden />
              <span className="pd-stage-tag">{currentItem.name}</span>
            </div>
          </div>

          <div className="pd-right">
            <p className="k-eyebrow" data-grp>
              Select Build — {currentItem.name}
            </p>
            <div className="pd-dots" data-grp>
              {items.map((c, i) => (
                <button
                  key={c.id || i}
                  type="button"
                  className={i === ci ? 'on' : ''}
                  style={{ '--c': c.hex || '#141516' }}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => swap(i)}
                />
              ))}
            </div>

            <p className="k-eyebrow" data-grp>
              {config?.chipsLabel || 'Focus'} — {chipsList[chipIdx]?.label}
            </p>
            <div ref={chips} className="pd-chips" data-grp>
              <span ref={chipHl} className="pd-chip-hl" />
              {chipsList.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  className={i === chipIdx ? 'on' : ''}
                  onClick={() => setChipIdx(i)}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {chipsList[chipIdx]?.detail && (
              <div className="pd-chip-detail" data-grp>
                {chipsList[chipIdx].detail}
              </div>
            )}

            <div className="pd-buy" data-grp>
              <button
                ref={btn}
                type="button"
                className={`pd-add ${added ? 'done' : ''}`}
                onClick={add}
              >
                <span>{added ? config?.ctaDoneText || 'Pinned ✓' : config?.ctaText || 'Open Live / Source'}</span>
              </button>
              {currentItem.repo && (
                <a
                  href={currentItem.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="pd-fav"
                  title="Open GitHub Repository"
                  data-cursor="GitHub"
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                  </svg>
                </a>
              )}
              <button
                ref={heart}
                type="button"
                className={`pd-fav ${fav ? 'on' : ''}`}
                onClick={pop}
                aria-pressed={fav}
                aria-label="Favourite"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {alsoList.length > 0 && (
          <div className="pd-also">
            <h3 className="k-h3" data-grp>
              {config?.alsoHeading || 'More Shipped Work'}
            </h3>
            <div className="pd-also-row" data-grp>
              {alsoList.map((a, i) => (
                <article
                  key={a.name + i}
                  className="pd-card"
                  onClick={() => a.href && window.open(a.href, '_blank', 'noopener,noreferrer')}
                >
                  <div className="pd-card-img">
                    <img src={a.front} alt={a.name} />
                    {a.back && <img className="b" src={a.back} alt="" aria-hidden />}
                  </div>
                  <h4>{a.name}</h4>
                  <p>
                    <span className="stars" aria-label={`${a.stars || 5} of 5`}>
                      {'★'.repeat(a.stars || 5)}
                    </span>
                    <b>{a.meta}</b>
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
