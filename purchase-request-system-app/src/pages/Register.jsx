import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = [
  { value: 'PRODUCTION', label: '🏭 Production — BOM & MRP entry' },
  { value: 'WAREHOUSE',  label: '📦 Warehouse — Stock matching & plans' },
  { value: 'PURCHASE',   label: '🛒 Purchase — Raise purchase requests' },
  { value: 'FINANCE',    label: '💰 Finance — Approve or reject requests' },
];

const DEPT_COLOR = { PRODUCTION: '#1d4ed8', WAREHOUSE: '#059669', PURCHASE: '#7c3aed', FINANCE: '#dc2626' };

export default function Register() {
  const { register }  = useAuth();
  const navigate      = useNavigate();
  const [form, setForm]       = useState({ fullName: '', email: '', password: '', department: 'PRODUCTION' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const color = DEPT_COLOR[form.department] || '#1e3a5f';

  return (
    <div className="auth-page">
      <div style={orb(300, 300, '#1d4ed8', '-10%', '-5%', 14)} />
      <div style={orb(200, 200, '#7c3aed', '70%', '75%', 10)} />

      <div className="auth-card" style={{ width: 440 }}>
        <div className="auth-logo">🛒</div>
        <h2 className="auth-title">Create account</h2>
        <p className="auth-sub">Join the Purchase Request System</p>

        {error && <div className="msg-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label className="field-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <span style={iconStyle}>👤</span>
              <input className="field-input" placeholder="e.g. Nishanth Rao"
                style={{ paddingLeft: 38 }}
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })} required />
            </div>
          </div>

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

          <div className="field">
            <label className="field-label">Department</label>
            <div style={{ position: 'relative' }}>
              <select className="field-select" value={form.department}
                style={{ paddingLeft: 13, borderColor: color, boxShadow: `0 0 0 2px ${color}22` }}
                onChange={e => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}
            style={{ marginTop: 4, padding: '12px 20px', fontSize: 15 }}>
            {loading ? <><span style={spinStyle} />Creating account…</> : <>Create Account →</>}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const iconStyle = { position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none', zIndex: 1 };
const spinStyle = { display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spinSlow .7s linear infinite', marginRight: 7 };
const orb = (w, h, color, top, left, blur) => ({ position: 'absolute', width: w, height: h, top, left, borderRadius: '50%', background: color, opacity: .12, filter: `blur(${blur}px)`, pointerEvents: 'none' });
