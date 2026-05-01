import { useNavigate } from 'react-router-dom';
import { FormEvent, useState } from 'react';

const FIELD_BG: React.CSSProperties = {
  background: '#0D3311',
  backgroundImage: `
    repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(255,255,255,0.1) 59px, rgba(255,255,255,0.1) 60px),
    repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(255,255,255,0.1) 59px, rgba(255,255,255,0.1) 60px),
    linear-gradient(135deg, #0D3311 0%, #1B5E20 100%)
  `,
};

const inputStyle: React.CSSProperties = {
  padding: '0.75rem 1rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '1rem',
  fontFamily: 'Barlow, sans-serif',
  width: '100%',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  fontFamily: 'Barlow Condensed, sans-serif',
  fontWeight: 600,
  fontSize: '0.75rem',
  letterSpacing: 2,
  textTransform: 'uppercase',
  color: '#888',
  display: 'block',
  marginBottom: 6,
};

const submitBtn: React.CSSProperties = {
  padding: '0.85rem',
  background: '#F9A825',
  color: '#0D3311',
  border: 'none',
  borderRadius: 4,
  fontFamily: 'Oswald, sans-serif',
  fontWeight: 700,
  fontSize: '1rem',
  letterSpacing: 2,
  textTransform: 'uppercase',
  cursor: 'pointer',
  width: '100%',
};

export default function LoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    first_name: '', last_name: '', email: '', password: '', role: 'player', skill_level: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
  };

  const handleLogin = async (ev: FormEvent) => {
    ev.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Login failed'); return; }
      localStorage.setItem('userId', String(data.user.user_id));
      localStorage.setItem('userName', data.user.first_name);
      navigate('/dashboard');
    } catch {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (ev: FormEvent) => {
    ev.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: regForm.first_name,
          last_name: regForm.last_name,
          email: regForm.email,
          password: regForm.password,
          role: regForm.role,
          skill_level: regForm.skill_level || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Registration failed'); return; }
      switchMode('login');
    } catch {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', ...FIELD_BG, padding: '2rem' }}>
      {/* Center circle decoration */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 320,
        height: 320,
        border: '3px solid rgba(255,255,255,0.07)',
        borderRadius: '50%',
        pointerEvents: 'none',
      }} />

      <section style={{
        width: '100%',
        maxWidth: 460,
        background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
        border: '1px solid #2a3a2a',
        borderLeft: '5px solid #F9A825',
        borderRadius: 6,
        padding: '2.5rem',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h1 style={{
            fontFamily: 'Oswald, sans-serif',
            fontWeight: 700,
            fontSize: '2.6rem',
            letterSpacing: 5,
            textTransform: 'uppercase',
            margin: 0,
            color: '#fff',
          }}>
            GAME <span style={{ color: '#F9A825' }}>ON</span>
          </h1>
          <p style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            color: '#666',
            fontSize: '0.78rem',
            letterSpacing: 3,
            textTransform: 'uppercase',
            margin: '0.5rem 0 0',
          }}>
            {mode === 'login' ? 'Welcome back, athlete' : 'Join the community'}
          </p>
        </div>

        {/* Toggle tabs */}
        <div style={{ display: 'flex', marginBottom: '1.5rem', borderBottom: '1px solid #2a3a2a' }}>
          {(['login', 'register'] as const).map(m => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              style={{
                flex: 1,
                background: 'none',
                border: 'none',
                borderBottom: mode === m ? '3px solid #F9A825' : '3px solid transparent',
                color: mode === m ? '#F9A825' : '#555',
                fontFamily: 'Barlow Condensed, sans-serif',
                fontWeight: 700,
                fontSize: '0.82rem',
                letterSpacing: 2.5,
                textTransform: 'uppercase',
                padding: '0.6rem',
                cursor: 'pointer',
                marginBottom: -1,
                transition: 'color 0.15s',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
            {error && <p style={{ color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.88rem', margin: 0 }}>{error}</p>}
            <button type="submit" disabled={loading} style={{ ...submitBtn, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={{ display: 'grid', gap: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>First Name</label>
                <input
                  value={regForm.first_name}
                  onChange={e => setRegForm(p => ({ ...p, first_name: e.target.value }))}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Last Name</label>
                <input
                  value={regForm.last_name}
                  onChange={e => setRegForm(p => ({ ...p, last_name: e.target.value }))}
                  required
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={regForm.email}
                onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                value={regForm.password}
                onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <select
                value={regForm.role}
                onChange={e => setRegForm(p => ({ ...p, role: e.target.value }))}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="player">Player</option>
                <option value="agent">Agent</option>
                <option value="scout">Scout</option>
                <option value="organizer">Organizer</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Skill Level</label>
              <select
                value={regForm.skill_level}
                onChange={e => setRegForm(p => ({ ...p, skill_level: e.target.value }))}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="">Select skill level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="pro">Pro</option>
              </select>
            </div>
            {error && <p style={{ color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.88rem', margin: 0 }}>{error}</p>}
            <button type="submit" disabled={loading} style={{ ...submitBtn, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
