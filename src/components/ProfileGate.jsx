import { motion } from 'motion/react';
import { PERSONAS, PICKER_ORDER } from '../data/personas';

const reach = () => `${Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))}px`;
const iris = (o, r) => `circle(${r} at ${Math.round(o.x)}px ${Math.round(o.y)}px)`;

const variants = {
  enter: ({ origin, first }) => (first ? { opacity: 0 } : { opacity: 1, clipPath: iris(origin, '0px') }),
  show: ({ origin, first }) => ({
    opacity: 1,
    clipPath: iris(origin, reach()),
    transition: { duration: first ? 0.4 : 0.85, ease: [0.76, 0, 0.24, 1] },
  }),
  leave: ({ origin }) => ({
    clipPath: iris(origin, '0px'),
    transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] },
  }),
};

const EMBLEMS = {
  owner: { code: 'YV', sub: 'OWNER · CMS', bg: '#EC6A2C', fg: '#0E0F11', ring: '#0E0F11' },
  hr: { code: 'HR', sub: 'PEOPLE · HONOURS', bg: '#A49A74', fg: '#0E0F11', ring: '#0E0F11' },
  recruiter: { code: 'RC', sub: 'LIVE · GITHUB', bg: '#E3EDF9', fg: '#0E0F11', ring: '#EC6A2C' },
  developer: { code: 'DV', sub: 'CODE · STACK', bg: '#0E3A4C', fg: '#F6F6F4', ring: '#EC6A2C' },
  visitor: { code: 'VS', sub: '3D VAULT · TOUR', bg: '#16181D', fg: '#EC6A2C', ring: '#A49A74' },
};

export default function ProfileGate({ onPick, reveal, origin, first }) {
  const handle = (id, upcoming) => (e) => {
    if (upcoming) return;
    const r = e.currentTarget.getBoundingClientRect();
    onPick(id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a profile"
      custom={{ origin, first }}
      variants={variants}
      initial="enter"
      animate="show"
      exit="leave"
      className="k-gate"
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="k-gate-eyebrow"
      >
        Yashwanth Varma Racharla · Select Profile
      </motion.p>

      <div style={{ overflow: 'hidden', marginBottom: '48px' }}>
        <motion.h1
          initial={{ y: '110%' }}
          animate={{ y: reveal ? 0 : '110%' }}
          transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="k-gate-title"
          style={{ margin: 0 }}
        >
          Who&rsquo;s viewing?
        </motion.h1>
      </div>

      <ul className="k-gate-grid">
        {PICKER_ORDER.map((id, i) => {
          const p = PERSONAS[id];
          const em = EMBLEMS[id] || EMBLEMS.visitor;
          const isUpcoming = Boolean(p.upcoming);
          return (
            <motion.li
              key={id}
              initial={{ opacity: 0, y: 26 }}
              animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
              transition={{ duration: 0.55, delay: 0.2 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                type="button"
                disabled={isUpcoming}
                aria-disabled={isUpcoming}
                onClick={handle(id, isUpcoming)}
                className={`k-gate-card ${isUpcoming ? 'is-upcoming' : ''}`}
              >
                <span className="k-gate-tile">
                  <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden>
                    <rect width="200" height="200" fill={em.bg} />
                    <path d="M100 100 L100 24 A76 76 0 1 1 24 100 Z" fill={em.ring} fillOpacity="0.16" />
                    <path
                      d="M100 100 L24 100 A76 76 0 0 1 100 24 Z"
                      fill="none"
                      stroke={em.fg}
                      strokeWidth="2"
                      strokeDasharray="4 6"
                    />
                    <text
                      x="100"
                      y="112"
                      textAnchor="middle"
                      fontFamily="'Krona One', sans-serif"
                      fontSize="44"
                      fill={em.fg}
                    >
                      {em.code}
                    </text>
                    <text
                      x="100"
                      y="174"
                      textAnchor="middle"
                      fontFamily="'Inter Tight', sans-serif"
                      fontWeight="700"
                      fontSize="10"
                      letterSpacing="2.5"
                      fill={em.fg}
                      opacity="0.78"
                    >
                      {isUpcoming ? 'UPCOMING' : em.sub}
                    </text>
                  </svg>
                  {isUpcoming && <span className="k-gate-upcoming">Upcoming</span>}
                  {!isUpcoming && <span className="k-gate-bar" />}
                </span>
                <span>
                  <span className="k-gate-name">{p.name}</span>
                  <span className="k-gate-blurb">{isUpcoming ? 'Upcoming' : p.blurb}</span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}
