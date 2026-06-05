import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* floating decorative orbs */}
      <div style={orb(260, 260, '#3b82f6', '10%', '-5%', 12)} />
      <div style={orb(180, 180, '#818cf8', '65%', '80%', 8)} />
      <div style={orb(120, 120, '#60a5fa', '85%', '15%', 15)} />

      <div className="auth-card">
        <div className="auth-logo">🛒</div>
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-sub">Purchase Request System — sign in to continue</p>

        {error && <div className="msg-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label className="field-label">Email address</label>
            <div style={{ position: 'relative' }}>
              <span style={iconStyle}>📧</span>
              <input className="field-input" type="email" placeholder="you@company.com"
                style={{ paddingLeft: 38 }}
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>

          <div className="field">
            <label className="field-label">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={iconStyle}>🔒</span>
              <input className="field-input"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                style={{ paddingLeft: 38, paddingRight: 40 }}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required />
              <button type="button" onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}
            style={{ marginTop: 4, padding: '12px 20px', fontSize: 15 }}>
            {loading ? <><span style={spinStyle} />Signing in…</> : <>Sign In →</>}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '14px 16px', background: '#f8fafc', borderRadius: 8, fontSize: 12, color: '#64748b', border: '1px solid #e2e8f0' }}>
          <strong style={{ color: '#475569' }}>Demo:</strong> nishanth@test.com / pass123
        </div>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

const iconStyle = {
  position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
  fontSize: 14, pointerEvents: 'none', zIndex: 1,
};
const spinStyle = {
  display: 'inline-block', width: 14, height: 14,
  border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff',
  borderRadius: '50%', animation: 'spinSlow .7s linear infinite', marginRight: 7,
};
const orb = (w, h, color, top, left, blur) => ({
  position: 'absolute', width: w, height: h, top, left,
  borderRadius: '50%', background: color, opacity: .12,
  filter: `blur(${blur}px)`, pointerEvents: 'none',
});
