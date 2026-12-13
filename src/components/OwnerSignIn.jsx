import { useState } from 'react';
import { signInOwner } from '../lib/ownerAuth';

const MESSAGES = {
  invalid: 'Email or password is incorrect. Access denied.',
  not_configured: 'Owner login is not configured. Set OWNER_EMAIL and OWNER_PASSWORD in deployment environment variables.',
  rate_limited: 'Too many attempts. Please wait a while and try again.',
  request_failed: 'Something went wrong. Please try again.',
};

export default function OwnerSignIn({ onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [trust, setTrust] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signInOwner(email, password, trust);
      onSuccess();
    } catch (e) {
      setError(MESSAGES[e.code] || MESSAGES.request_failed);
    }
    setBusy(false);
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center px-5"
      style={{ background: 'rgba(14,15,17,0.88)', backdropFilter: 'blur(8px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Owner sign-in"
    >
      <div
        className="osign-card"
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#0E0F11',
          border: '2px solid #EC6A2C',
          padding: '36px 32px',
          color: '#E1E5EA',
          position: 'relative',
          boxShadow: '0 30px 60px rgba(0,0,0,0.65)',
        }}
      >
        <button
          type="button"
          className="osign-close"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            width: '34px',
            height: '34px',
            background: '#16181D',
            color: '#E1E5EA',
            border: '1px solid rgba(225,229,234,0.25)',
            fontWeight: 700,
          }}
        >
          ✕
        </button>

        <p className="k-eyebrow" style={{ color: '#EC6A2C', marginBottom: '10px' }}>
          Restricted Module · Owner Only
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '26px',
            textTransform: 'uppercase',
            color: '#fff',
            marginBottom: '8px',
          }}
        >
          Yashwanth Varma
        </h2>
        <p style={{ fontSize: '14px', color: '#A49A74', marginBottom: '24px', lineHeight: 1.45 }}>
          Enter your owner email and password to unlock the live Portfolio Data Editor across all profiles.
        </p>

        <form onSubmit={submit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
            <input
              type="email"
              autoComplete="username"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Owner Email"
              aria-label="Email"
              className="osign-input"
              style={{
                width: '100%',
                background: '#16181D',
                border: '1.5px solid rgba(225,229,234,0.22)',
                padding: '14px 16px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none',
              }}
            />
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Owner Password"
              aria-label="Password"
              className="osign-input"
              style={{
                width: '100%',
                background: '#16181D',
                border: '1.5px solid rgba(225,229,234,0.22)',
                padding: '14px 16px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '13px',
              color: '#A49A74',
              marginBottom: '22px',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={trust}
              onChange={(e) => setTrust(e.target.checked)}
              style={{ accentColor: '#EC6A2C' }}
            />
            Keep this device signed in
          </label>

          <button
            type="submit"
            disabled={busy || !email || !password}
            style={{
              width: '100%',
              height: '52px',
              background: '#EC6A2C',
              color: '#0E0F11',
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              opacity: busy || !email || !password ? 0.5 : 1,
            }}
          >
            {busy ? 'Verifying…' : 'Unlock Owner Module →'}
          </button>
        </form>

        {error && (
          <p
            role="alert"
            style={{
              marginTop: '16px',
              padding: '10px 12px',
              background: 'rgba(227,38,45,0.16)',
              border: '1px solid #E3262D',
              color: '#ff8a8e',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
