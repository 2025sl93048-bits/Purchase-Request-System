import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch {
      setError('Invalid username or password');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Purchase Request System</h2>
        <h3 style={styles.sub}>Sign In</h3>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Username</label>
          <input style={styles.input} value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} required />
          <label style={styles.label}>Password</label>
          <input style={styles.input} type="password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button type="submit" style={styles.btn}>Login</button>
        </form>
        <p style={styles.link}>Don't have an account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f4f8' },
  card: { background: '#fff', padding: 40, borderRadius: 8, boxShadow: '0 2px 16px #0001', width: 360 },
  title: { margin: '0 0 4px', color: '#1e3a5f', fontSize: 20, textAlign: 'center' },
  sub: { margin: '0 0 20px', color: '#555', textAlign: 'center', fontWeight: 400 },
  label: { display: 'block', marginBottom: 4, fontSize: 13, color: '#444' },
  input: { width: '100%', padding: '8px 10px', marginBottom: 14, border: '1px solid #ccc', borderRadius: 4, fontSize: 14, boxSizing: 'border-box' },
  btn: { width: '100%', padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, fontSize: 15, cursor: 'pointer' },
  error: { color: 'red', fontSize: 13, marginBottom: 10 },
  link: { marginTop: 16, textAlign: 'center', fontSize: 13 },
};
