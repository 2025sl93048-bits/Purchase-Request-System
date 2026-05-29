import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = ['PRODUCTION', 'WAREHOUSE', 'PURCHASE', 'FINANCE'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '', department: 'PRODUCTION' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data || 'Registration failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Register</h2>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit}>
          {['fullName', 'username', 'email'].map(field => (
            <div key={field}>
              <label style={styles.label}>{field === 'fullName' ? 'Full Name' : field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input style={styles.input} value={form[field]}
                onChange={e => setForm({ ...form, [field]: e.target.value })} required />
            </div>
          ))}
          <label style={styles.label}>Password</label>
          <input style={styles.input} type="password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <label style={styles.label}>Department</label>
          <select style={styles.input} value={form.department}
            onChange={e => setForm({ ...form, department: e.target.value })}>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <button type="submit" style={styles.btn}>Register</button>
        </form>
        <p style={styles.link}>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f4f8' },
  card: { background: '#fff', padding: 40, borderRadius: 8, boxShadow: '0 2px 16px #0001', width: 380 },
  title: { margin: '0 0 20px', color: '#1e3a5f', textAlign: 'center' },
  label: { display: 'block', marginBottom: 4, fontSize: 13, color: '#444' },
  input: { width: '100%', padding: '8px 10px', marginBottom: 14, border: '1px solid #ccc', borderRadius: 4, fontSize: 14, boxSizing: 'border-box' },
  btn: { width: '100%', padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, fontSize: 15, cursor: 'pointer' },
  error: { color: 'red', fontSize: 13, marginBottom: 10 },
  link: { marginTop: 16, textAlign: 'center', fontSize: 13 },
};
