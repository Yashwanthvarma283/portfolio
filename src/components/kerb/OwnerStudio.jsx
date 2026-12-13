import { useState } from 'react';

const TABS = [
  { id: 'myself', label: 'Myself & Education' },
  { id: 'experience', label: 'Experience & Hackathons' },
  { id: 'projects', label: 'Projects' },
  { id: 'capstones', label: 'CS Capstones' },
  { id: 'credentials', label: 'Awards & Certs' },
  { id: 'skills', label: 'Skills & Collab Tabs' },
  { id: 'security', label: 'Owner Security & Export' },
];

const inp = {
  width: '100%',
  background: '#16181D',
  border: '1.5px solid rgba(225,229,234,0.22)',
  padding: '10px 12px',
  color: '#F6F6F4',
  fontSize: '14px',
  fontFamily: 'var(--font-body)',
  outline: 'none',
};

const lbl = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#A49A74',
  marginBottom: '6px',
};

export default function OwnerStudio({
  data,
  onSave,
  onReset,
  open,
  onClose,
  previewPersona,
  onChangePreviewPersona,
}) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(data)));
  const [tab, setTab] = useState('myself');
  const [savedMsg, setSavedMsg] = useState('');

  if (!open) return null;

  const setField = (key, val) => setDraft((d) => ({ ...d, [key]: val }));
  const setEdu = (key, val) =>
    setDraft((d) => ({ ...d, education: { ...(d.education || {}), [key]: val } }));

  const handleSave = async () => {
    await onSave(draft);
    setSavedMsg('Saved! All profiles updated live ✓');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleExport = () => {
    const content = `export const portfolioData = ${JSON.stringify(draft, null, 2)};\n`;
    const blob = new Blob([content], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolioData.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[9992] flex items-center justify-center p-4"
      style={{ background: 'rgba(7,22,29,0.88)', backdropFilter: 'blur(8px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Owner Portfolio Data Studio"
    >
      <div
        className="os-modal"
        style={{
          width: '100%',
          maxWidth: '1180px',
          height: '88vh',
          background: '#0E0F11',
          border: '2px solid #EC6A2C',
          color: '#E1E5EA',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 32px 80px rgba(0,0,0,0.75)',
        }}
      >
        {/* Top Bar */}
        <div
          className="os-topbar"
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid rgba(225,229,234,0.16)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            background: '#16181D',
          }}
        >
          <div>
            <span className="k-eyebrow" style={{ color: '#EC6A2C' }}>
              Yashwanth Varma · Owner Control Studio
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                color: '#fff',
                marginTop: '4px',
              }}
            >
              Edit Portfolio Data Across All Profiles
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
            <label style={{ fontSize: '12px', color: '#A49A74', fontWeight: 700, textTransform: 'uppercase' }}>
              Preview Profile:
              <select
                value={previewPersona}
                onChange={(e) => onChangePreviewPersona(e.target.value)}
                style={{
                  marginLeft: '8px',
                  background: '#0E0F11',
                  color: '#EC6A2C',
                  border: '1.5px solid #EC6A2C',
                  padding: '6px 10px',
                  fontWeight: 700,
                }}
              >
                <option value="owner">Owner (All 12 Sections)</option>
                <option value="hr">HR View</option>
                <option value="recruiter">Recruiter View</option>
                <option value="developer">Developer View</option>
                <option value="visitor">Visitor View</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleSave}
              style={{
                padding: '10px 20px',
                background: '#EC6A2C',
                color: '#0E0F11',
                fontFamily: 'var(--font-display)',
                fontSize: '12px',
                textTransform: 'uppercase',
              }}
            >
              Save Changes ✓
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 16px',
                background: '#0E0F11',
                color: '#fff',
                border: '1.5px solid rgba(225,229,234,0.3)',
                fontWeight: 700,
                fontSize: '12px',
                textTransform: 'uppercase',
              }}
            >
              Close Studio ✕
            </button>
          </div>
        </div>

        {savedMsg && (
          <div
            style={{
              background: '#EC6A2C',
              color: '#0E0F11',
              padding: '8px 24px',
              fontWeight: 700,
              fontSize: '13px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {savedMsg}
          </div>
        )}

        {/* Body: Sidebar Tabs + Form Content */}
        <div className="os-body" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', flex: 1, minHeight: 0 }}>
          {/* Sidebar */}
          <div
            className="os-sidebar"
            style={{
              borderRight: '1px solid rgba(225,229,234,0.14)',
              padding: '16px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              overflowY: 'auto',
            }}
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className="os-tab-btn"
                onClick={() => setTab(t.id)}
                style={{
                  textAlign: 'left',
                  padding: '12px 14px',
                  fontWeight: 700,
                  fontSize: '13px',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  background: tab === t.id ? '#EC6A2C' : 'transparent',
                  color: tab === t.id ? '#0E0F11' : '#E1E5EA',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Content Panel */}
          <div className="os-content" style={{ padding: '24px 28px', overflowY: 'auto' }}>
            {tab === 'myself' && (
              <div className="os-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div>
                  <span style={lbl}>Full Name</span>
                  <input style={inp} value={draft.name || ''} onChange={(e) => setField('name', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>First Name (Hero & Footer Wordmark)</span>
                  <input style={inp} value={draft.firstName || ''} onChange={(e) => setField('firstName', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Primary Role</span>
                  <input style={inp} value={draft.role || ''} onChange={(e) => setField('role', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Tagline</span>
                  <input style={inp} value={draft.tagline || ''} onChange={(e) => setField('tagline', e.target.value)} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={lbl}>About Myself / Summary</span>
                  <textarea
                    rows={3}
                    style={inp}
                    value={draft.summary || ''}
                    onChange={(e) => setField('summary', e.target.value)}
                  />
                </div>
                <div>
                  <span style={lbl}>Email</span>
                  <input style={inp} value={draft.email || ''} onChange={(e) => setField('email', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Phone</span>
                  <input style={inp} value={draft.phone || ''} onChange={(e) => setField('phone', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>GitHub URL</span>
                  <input style={inp} value={draft.github || ''} onChange={(e) => setField('github', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>LinkedIn URL</span>
                  <input style={inp} value={draft.linkedin || ''} onChange={(e) => setField('linkedin', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Resume PDF URL</span>
                  <input style={inp} value={draft.resumeUrl || ''} onChange={(e) => setField('resumeUrl', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Location</span>
                  <input style={inp} value={draft.location || ''} onChange={(e) => setField('location', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Degree</span>
                  <input style={inp} value={draft.education?.degree || ''} onChange={(e) => setEdu('degree', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Institution</span>
                  <input style={inp} value={draft.education?.institution || ''} onChange={(e) => setEdu('institution', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>Period</span>
                  <input style={inp} value={draft.education?.period || ''} onChange={(e) => setEdu('period', e.target.value)} />
                </div>
                <div>
                  <span style={lbl}>CGPA</span>
                  <input style={inp} value={draft.education?.cgpa || ''} onChange={(e) => setEdu('cgpa', e.target.value)} />
                </div>
              </div>
            )}

            {tab === 'experience' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px' }}>Work Experience & Hackathons</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setField('experience', [
                        ...(draft.experience || []),
                        {
                          id: `exp-${Date.now()}`,
                          role: 'Software Engineering Intern',
                          company: 'New Company',
                          type: 'Remote',
                          period: '2026',
                          tools: ['Java', 'Spring Boot'],
                          bullets: ['Delivered key backend microservices.'],
                        },
                      ])
                    }
                    style={{ padding: '8px 14px', background: '#EC6A2C', color: '#0E0F11', fontWeight: 700, fontSize: '12px' }}
                  >
                    + Add Experience
                  </button>
                </div>
                {(draft.experience || []).map((ex, i) => (
                  <div
                    key={ex.id || i}
                    className="os-grid-2"
                    style={{ padding: '18px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Role</span>
                      <input
                        style={inp}
                        value={ex.role || ''}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[i] = { ...next[i], role: e.target.value };
                          setField('experience', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Company / Hackathon</span>
                      <input
                        style={inp}
                        value={ex.company || ''}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[i] = { ...next[i], company: e.target.value };
                          setField('experience', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Period</span>
                      <input
                        style={inp}
                        value={ex.period || ''}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[i] = { ...next[i], period: e.target.value };
                          setField('experience', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Tools (comma separated)</span>
                      <input
                        style={inp}
                        value={(ex.tools || []).join(', ')}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[i] = { ...next[i], tools: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) };
                          setField('experience', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Bullets (one per line)</span>
                      <textarea
                        rows={3}
                        style={inp}
                        value={(ex.bullets || []).join('\n')}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[i] = { ...next[i], bullets: e.target.value.split('\n').filter(Boolean) };
                          setField('experience', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setField('experience', draft.experience.filter((_, idx) => idx !== i))}
                        style={{ color: '#E3262D', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}
                      >
                        Delete Entry ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'projects' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px' }}>Projects ({draft.projects?.length || 0})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setField('projects', [
                        ...(draft.projects || []),
                        {
                          id: `proj-${Date.now()}`,
                          index: String((draft.projects?.length || 0) + 1).padStart(2, '0'),
                          name: 'New Project',
                          word: 'BUILD',
                          badge: 'Spring Boot · React',
                          pitch: 'Short project summary.',
                          solved: 'Detailed architecture explanation.',
                          tech: ['Java 21', 'Spring Boot 3', 'React'],
                          live: 'https://github.com/Yashwanthvarma283',
                          repos: [{ label: 'Source', url: 'https://github.com/Yashwanthvarma283' }],
                          image: '',
                        },
                      ])
                    }
                    style={{ padding: '8px 14px', background: '#EC6A2C', color: '#0E0F11', fontWeight: 700, fontSize: '12px' }}
                  >
                    + Add Project
                  </button>
                </div>
                {(draft.projects || []).map((pr, i) => (
                  <div
                    key={pr.id || i}
                    className="os-grid-2"
                    style={{ padding: '18px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Project Name</span>
                      <input
                        style={inp}
                        value={pr.name || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], name: e.target.value };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Short Badge (e.g. Spring Boot 3 · PostgreSQL)</span>
                      <input
                        style={inp}
                        value={pr.badge || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], badge: e.target.value };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Live Demo URL</span>
                      <input
                        style={inp}
                        value={pr.live || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], live: e.target.value };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>GitHub Repo URL</span>
                      <input
                        style={inp}
                        value={pr.repos?.[0]?.url || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], repos: [{ label: 'Source', url: e.target.value }] };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Tech Stack (comma separated)</span>
                      <input
                        style={inp}
                        value={(pr.tech || []).join(', ')}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], tech: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Pitch / Summary</span>
                      <textarea
                        rows={2}
                        style={inp}
                        value={pr.pitch || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], pitch: e.target.value };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Architecture & What It Solved</span>
                      <textarea
                        rows={2}
                        style={inp}
                        value={pr.solved || ''}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[i] = { ...next[i], solved: e.target.value };
                          setField('projects', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setField('projects', draft.projects.filter((_, idx) => idx !== i))}
                        style={{ color: '#E3262D', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}
                      >
                        Delete Project ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'capstones' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px' }}>CS Capstones</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setField('capstones', [
                        ...(draft.capstones || []),
                        {
                          id: `cap-${Date.now()}`,
                          name: 'New Capstone',
                          pitch: 'Capstone description.',
                          tech: ['TypeScript', 'Compilers'],
                          repo: 'https://github.com/Yashwanthvarma283',
                        },
                      ])
                    }
                    style={{ padding: '8px 14px', background: '#EC6A2C', color: '#0E0F11', fontWeight: 700, fontSize: '12px' }}
                  >
                    + Add Capstone
                  </button>
                </div>
                {(draft.capstones || []).map((cp, i) => (
                  <div
                    key={cp.id || i}
                    className="os-grid-2"
                    style={{ padding: '18px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Capstone Name</span>
                      <input
                        style={inp}
                        value={cp.name || ''}
                        onChange={(e) => {
                          const next = [...draft.capstones];
                          next[i] = { ...next[i], name: e.target.value };
                          setField('capstones', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>GitHub Repo URL</span>
                      <input
                        style={inp}
                        value={cp.repo || ''}
                        onChange={(e) => {
                          const next = [...draft.capstones];
                          next[i] = { ...next[i], repo: e.target.value };
                          setField('capstones', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Pitch</span>
                      <input
                        style={inp}
                        value={cp.pitch || ''}
                        onChange={(e) => {
                          const next = [...draft.capstones];
                          next[i] = { ...next[i], pitch: e.target.value };
                          setField('capstones', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setField('capstones', draft.capstones.filter((_, idx) => idx !== i))}
                        style={{ color: '#E3262D', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}
                      >
                        Delete Capstone ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'credentials' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px' }}>Awards & Certifications</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setField('credentials', [
                        ...(draft.credentials || []),
                        {
                          id: `cred-${Date.now()}`,
                          title: 'New Certification / Award',
                          shortTitle: 'New Credential',
                          issuer: 'Issuer Name',
                          year: '2026',
                          type: 'VERIFIED',
                          link: 'https://linkedin.com/in/yashwanthvarmaracharla',
                        },
                      ])
                    }
                    style={{ padding: '8px 14px', background: '#EC6A2C', color: '#0E0F11', fontWeight: 700, fontSize: '12px' }}
                  >
                    + Add Credential
                  </button>
                </div>
                {(draft.credentials || []).map((cr, i) => (
                  <div
                    key={cr.id || i}
                    className="os-grid-2"
                    style={{ padding: '18px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Full Title</span>
                      <input
                        style={inp}
                        value={cr.title || ''}
                        onChange={(e) => {
                          const next = [...draft.credentials];
                          next[i] = { ...next[i], title: e.target.value };
                          setField('credentials', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Short Card Title</span>
                      <input
                        style={inp}
                        value={cr.shortTitle || ''}
                        onChange={(e) => {
                          const next = [...draft.credentials];
                          next[i] = { ...next[i], shortTitle: e.target.value };
                          setField('credentials', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Issuer</span>
                      <input
                        style={inp}
                        value={cr.issuer || ''}
                        onChange={(e) => {
                          const next = [...draft.credentials];
                          next[i] = { ...next[i], issuer: e.target.value };
                          setField('credentials', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Year</span>
                      <input
                        style={inp}
                        value={cr.year || ''}
                        onChange={(e) => {
                          const next = [...draft.credentials];
                          next[i] = { ...next[i], year: e.target.value };
                          setField('credentials', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Verification URL</span>
                      <input
                        style={inp}
                        value={cr.link || ''}
                        onChange={(e) => {
                          const next = [...draft.credentials];
                          next[i] = { ...next[i], link: e.target.value };
                          setField('credentials', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setField('credentials', draft.credentials.filter((_, idx) => idx !== i))}
                        style={{ color: '#E3262D', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}
                      >
                        Delete Credential ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'skills' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px' }}>Skill Categories</h3>
                {(draft.skills || []).map((sk, i) => (
                  <div
                    key={i}
                    className="os-grid-skill"
                    style={{ padding: '16px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '260px 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Category</span>
                      <input
                        style={inp}
                        value={sk.category || ''}
                        onChange={(e) => {
                          const next = [...draft.skills];
                          next[i] = { ...next[i], category: e.target.value };
                          setField('skills', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Skills (comma separated)</span>
                      <input
                        style={inp}
                        value={(sk.items || []).join(', ')}
                        onChange={(e) => {
                          const next = [...draft.skills];
                          next[i] = { ...next[i], items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) };
                          setField('skills', next);
                        }}
                      />
                    </div>
                  </div>
                ))}

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', marginTop: '12px' }}>
                  Developer Collaboration Interest Tabs
                </h3>
                {(draft.collabInterests || []).map((ci, i) => (
                  <div
                    key={ci.id || i}
                    className="os-grid-2"
                    style={{ padding: '16px', border: '1px solid rgba(225,229,234,0.2)', background: '#121418', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
                  >
                    <div>
                      <span style={lbl}>Tab Label</span>
                      <input
                        style={inp}
                        value={ci.tab || ''}
                        onChange={(e) => {
                          const next = [...draft.collabInterests];
                          next[i] = { ...next[i], tab: e.target.value };
                          setField('collabInterests', next);
                        }}
                      />
                    </div>
                    <div>
                      <span style={lbl}>Title</span>
                      <input
                        style={inp}
                        value={ci.title || ''}
                        onChange={(e) => {
                          const next = [...draft.collabInterests];
                          next[i] = { ...next[i], title: e.target.value };
                          setField('collabInterests', next);
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={lbl}>Description</span>
                      <textarea
                        rows={2}
                        style={inp}
                        value={ci.desc || ''}
                        onChange={(e) => {
                          const next = [...draft.collabInterests];
                          next[i] = { ...next[i], desc: e.target.value };
                          setField('collabInterests', next);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'security' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '540px' }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', marginBottom: '10px' }}>
                    Owner Authentication
                  </h3>
                  <p style={{ fontSize: '13px', color: '#A49A74', lineHeight: 1.55 }}>
                    Owner email and password are verified server-side using the{' '}
                    <code style={{ color: '#F6F6F4' }}>OWNER_EMAIL</code> and{' '}
                    <code style={{ color: '#F6F6F4' }}>OWNER_PASSWORD</code> environment variables in your deployment
                    settings (or Supabase Auth). Update those deployment variables to rotate credentials.
                  </p>
                </div>

                <div style={{ borderTop: '1px solid rgba(225,229,234,0.16)', paddingTop: '20px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', marginBottom: '10px' }}>
                    Export or Reset Portfolio Data
                  </h3>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleExport}
                      style={{ padding: '12px 18px', background: '#E1E5EA', color: '#0E0F11', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase' }}
                    >
                      ⬇ Export portfolioData.js
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setSavedMsg('Reset to default portfolioData.js ✓');
                      }}
                      style={{ padding: '12px 18px', border: '1.5px solid #E3262D', color: '#E3262D', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase' }}
                    >
                      ↺ Reset to Default Data
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
