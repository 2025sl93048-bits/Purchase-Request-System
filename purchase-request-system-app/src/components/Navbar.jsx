import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEPT_LINKS = {
  PRODUCTION: [{ to: '/bom', label: '📋 BOM / MRP' }],
  WAREHOUSE:  [{ to: '/bom', label: '📋 View BOM' }, { to: '/stock', label: '📦 Stock Matching' }, { to: '/purchase-plan', label: '📑 Purchase Plan' }],
  PURCHASE:   [{ to: '/purchase-plan', label: '📑 Purchase Plans' }, { to: '/purchase-request', label: '🎟 Purchase Requests' }],
  FINANCE:    [{ to: '/approval', label: '✅ Approvals' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = user ? (DEPT_LINKS[user.department] || []) : [];

  const isActive = (path) => location.pathname === path;
  const linkStyle = (path) => `nav-link${isActive(path) ? ' nav-link-active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="navbar-brand-icon">🛒</div>
        PRS
      </div>

      <div className="navbar-links">
        {user && <Link to="/dashboard" className={linkStyle('/dashboard')}>🏠 Dashboard</Link>}
        {links.map(l => <Link key={l.to} to={l.to} className={linkStyle(l.to)}>{l.label}</Link>)}
        {user && <Link to="/status" className={linkStyle('/status')}>📊 Status</Link>}
        {user && <Link to="/reports" className={linkStyle('/reports')}>📈 Reports</Link>}
      </div>

      {user && (
        <div className="navbar-user">
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user.fullName || user.email}</span>
            <span className="navbar-user-dept">{user.department}</span>
          </div>
          <button className="btn-logout" onClick={() => { logout(); navigate('/login'); }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
