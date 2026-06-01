import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const deptLinks = {
    PRODUCTION: [{ to: '/bom', label: 'BOM / MRP' }],
    WAREHOUSE: [{ to: '/bom', label: 'View BOM' }, { to: '/stock', label: 'Stock Matching' }, { to: '/purchase-plan', label: 'Purchase Plan' }],
    PURCHASE: [{ to: '/purchase-plan', label: 'Purchase Plan' }, { to: '/purchase-request', label: 'Purchase Requests' }],
    FINANCE: [{ to: '/approval', label: 'Approvals' }],
  };

  const links = user ? (deptLinks[user.department] || []) : [];

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>Purchase Request System</div>
      <div style={styles.links}>
        {user && <Link to="/dashboard" style={styles.link}>Dashboard</Link>}
        {links.map(l => <Link key={l.to} to={l.to} style={styles.link}>{l.label}</Link>)}
        {user && <Link to="/status" style={styles.link}>Status</Link>}
        {user && <Link to="/reports" style={styles.link}>Reports</Link>}
      </div>
      {user && (
        <div style={styles.right}>
          <span style={styles.userInfo}>{user.fullName || user.email} ({user.department})</span>
          <button onClick={handleLogout} style={styles.btn}>Logout</button>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', alignItems: 'center', background: '#1e3a5f', padding: '0 24px', height: 56, gap: 24 },
  brand: { color: '#fff', fontWeight: 700, fontSize: 18, marginRight: 16 },
  links: { display: 'flex', gap: 16, flex: 1 },
  link: { color: '#90caf9', textDecoration: 'none', fontSize: 14 },
  right: { display: 'flex', alignItems: 'center', gap: 12 },
  userInfo: { color: '#ccc', fontSize: 13 },
  btn: { background: '#e53935', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: 4, cursor: 'pointer' },
};
