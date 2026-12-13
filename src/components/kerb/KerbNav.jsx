import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import Magnetic from './Magnetic';
import { onKerbLift, isStatic } from '../../lib/kerbMotion';
import { useProfile } from '../../context/ProfileContext';
import { PERSONAS, PICKER_ORDER } from '../../data/personas';

const EMBLEMS = {
  owner: { code: 'YV', bg: '#EC6A2C', fg: '#0E0F11' },
  hr: { code: 'HR', bg: '#A49A74', fg: '#0E0F11' },
  recruiter: { code: 'RC', bg: '#E3EDF9', fg: '#0E0F11' },
  developer: { code: 'DV', bg: '#0E3A4C', fg: '#F6F6F4' },
  visitor: { code: 'VS', bg: '#16181D', fg: '#EC6A2C' },
};

export default function KerbNav({ navItems = [], personaName = 'PORTFOLIO', onOpenEditor }) {
  const { personaId, pick, switchProfile, isOwner, signOut } = useProfile();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [tone, setTone] = useState('ink');
  const [bag, setBag] = useState(0);
  const [hl, setHl] = useState({ y: 0, h: 0, on: false });
  const [profileHl, setProfileHl] = useState({ y: 0, h: 0, on: false });
  const root = useRef(null);
  const bagEl = useRef(null);
  const profileTimer = useRef(null);
  const menuTimer = useRef(null);

  const onProfileEnter = () => {
    if (profileTimer.current) clearTimeout(profileTimer.current);
    if (menuTimer.current) clearTimeout(menuTimer.current);
    setMenuOpen(false);
    setProfilesOpen(true);
  };

  const onProfileLeave = () => {
    if (profileTimer.current) clearTimeout(profileTimer.current);
    profileTimer.current = setTimeout(() => {
      setProfilesOpen(false);
      setProfileHl((h) => ({ ...h, on: false }));
    }, 220);
  };

  const onMenuEnter = () => {
    if (menuTimer.current) clearTimeout(menuTimer.current);
    if (profileTimer.current) clearTimeout(profileTimer.current);
    setProfilesOpen(false);
    setMenuOpen(true);
  };

  const onMenuLeave = () => {
    if (menuTimer.current) clearTimeout(menuTimer.current);
    menuTimer.current = setTimeout(() => {
      setMenuOpen(false);
      setHl((h) => ({ ...h, on: false }));
    }, 220);
  };

  const navRef = root;
  const pointerFocusedRef = useRef(false);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
        setProfilesOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setProfilesOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navRef]);

  useEffect(() => {
    return () => {
      if (profileTimer.current) clearTimeout(profileTimer.current);
      if (menuTimer.current) clearTimeout(menuTimer.current);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = '';
    const loop = () => {
      const y = 44;
      let t = 'light';
      document.querySelectorAll('[data-nav]').forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) t = s.dataset.nav;
      });
      if (t !== last) {
        last = t;
        setTone(t === 'dark' ? 'white' : 'ink');
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    const onBag = () => {
      setBag((b) => b + 1);
      if (bagEl.current && !isStatic()) {
        gsap.fromTo(bagEl.current, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' });
      }
    };
    window.addEventListener('kerb:bag', onBag);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('kerb:bag', onBag);
    };
  }, []);

  useEffect(() => {
    if (isStatic() || !root.current) return undefined;
    return onKerbLift(() =>
      gsap.fromTo(root.current, { y: -70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.2 })
    );
  }, []);

  const go = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      if (window.lenis) window.lenis.scrollTo(el, { duration: 1.4 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav ref={root} className={`k-nav ${tone === 'white' ? 'is-white' : ''} ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
      <a href="#hero" className="k-logo" onClick={(e) => go(e, '#hero')}>
        <span className="k-logo-line">PORTFOLIO</span>
        <span className="k-logo-line">
          SOFTWARE ENGINEER<span className="k-hide-xs"> · 2027 GRAD</span>
        </span>
      </a>

      <div className="k-tab">
        {isOwner && onOpenEditor && (
          <button
            type="button"
            className="k-switch-btn k-edit-btn"
            onClick={onOpenEditor}
            data-cursor="Edit"
            aria-label="Edit Portfolio Data"
          >
            ✎ Edit<span className="k-hide-sm"> Portfolio Data</span>
          </button>
        )}

        {/* Change Profile Button with exclusive Profiles Dropdown */}
        <div
          className={`k-profile-wrap ${profilesOpen ? 'is-open' : ''}`}
          onMouseEnter={onProfileEnter}
          onMouseLeave={onProfileLeave}
        >
          <Magnetic strength={0.2}>
            <button
              type="button"
              className="k-switch-btn"
              onClick={() => switchProfile()}
              title="Switch Viewer Profile"
              aria-expanded={profilesOpen}
              aria-haspopup="true"
            >
              <span className="k-tab-dots" aria-hidden>
                <i />
              </span>
              <span className="k-switch-label">⇄ {personaName}</span>
            </button>
          </Magnetic>

          <div className="k-panel" role="menu" aria-label="Profiles">
            <span
              className="k-hl"
              style={{ transform: `translateY(${profileHl.y}px)`, height: profileHl.h, opacity: profileHl.on ? 1 : 0 }}
            />
            {PICKER_ORDER.map((id) => {
              const p = PERSONAS[id];
              const isCurrent = id === personaId;
              const isUpcoming = Boolean(p.upcoming);
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitem"
                  disabled={isUpcoming}
                  aria-disabled={isUpcoming}
                  className="k-panel-link"
                  style={isUpcoming ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                  onClick={() => {
                    if (isUpcoming) return;
                    setProfilesOpen(false);
                    pick(id);
                  }}
                  onMouseEnter={(e) => {
                    if (isUpcoming) return;
                    setProfileHl({ y: e.currentTarget.offsetTop, h: e.currentTarget.offsetHeight, on: true });
                  }}
                >
                  <span>{p.name}</span>
                  <em>{isUpcoming ? 'UPCOMING' : isCurrent ? 'ACTIVE' : '→'}</em>
                </button>
              );
            })}
            <button
              type="button"
              className="k-panel-link"
              onClick={() => {
                setProfilesOpen(false);
                switchProfile();
              }}
              onMouseEnter={(e) =>
                setProfileHl({ y: e.currentTarget.offsetTop, h: e.currentTarget.offsetHeight, on: true })
              }
            >
              <span>All Profiles</span>
              <em>⇄</em>
            </button>
          </div>
        </div>

        {/* Menu Button with exclusive Navigation Dropdown */}
        <div
          className={`k-menu-wrap ${menuOpen ? 'is-open' : ''}`}
          onMouseEnter={onMenuEnter}
          onMouseLeave={onMenuLeave}
        >
          <Magnetic strength={0.2}>
            <button
              type="button"
              className="k-tab-btn"
              aria-expanded={menuOpen}
              onPointerDown={() => {
                pointerFocusedRef.current = true;
              }}
              onClick={() => {
                pointerFocusedRef.current = false;
                setProfilesOpen(false);
                setMenuOpen((o) => !o);
              }}
              onFocus={() => {
                if (!pointerFocusedRef.current) setMenuOpen(true);
                pointerFocusedRef.current = false;
              }}
            >
              <span className="k-tab-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              Menu
              <span ref={bagEl} data-bag className="k-bag">
                Pin {bag}
              </span>
            </button>
          </Magnetic>

          <div className="k-panel" role="menu">
            <span
              className="k-hl"
              style={{ transform: `translateY(${hl.y}px)`, height: hl.h, opacity: hl.on ? 1 : 0 }}
            />
            {navItems.map((n) => (
              <a
                key={n.href}
                href={n.href}
                role="menuitem"
                onClick={(e) => {
                  setMenuOpen(false);
                  go(e, n.href);
                }}
                onMouseEnter={(e) =>
                  setHl({ y: e.currentTarget.offsetTop, h: e.currentTarget.offsetHeight, on: true })
                }
              >
                {n.label}
                <em>→</em>
              </a>
            ))}
            <button
              type="button"
              className="k-panel-link"
              onClick={() => {
                setMenuOpen(false);
                switchProfile();
              }}
              onMouseEnter={(e) =>
                setHl({ y: e.currentTarget.offsetTop, h: e.currentTarget.offsetHeight, on: true })
              }
            >
              Switch Profile ({personaName})
              <em>⇄</em>
            </button>
            {isOwner && (
              <button
                type="button"
                className="k-panel-link"
                onClick={() => {
                  setMenuOpen(false);
                  signOut();
                }}
                onMouseEnter={(e) =>
                  setHl({ y: e.currentTarget.offsetTop, h: e.currentTarget.offsetHeight, on: true })
                }
              >
                Sign Out Owner
                <em>×</em>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
