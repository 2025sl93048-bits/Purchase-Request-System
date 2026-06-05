import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const DEPT_MODULES = {
  PRODUCTION: [
    { to: '/bom',     icon: '📋', label: 'BOM / MRP Entry',     desc: 'Enter Bill of Materials and MRP for customer orders' },
    { to: '/status',  icon: '📊', label: 'View My Status',       desc: 'Track status of your material requests' },
    { to: '/reports', icon: '📈', label: 'Reports',              desc: 'View material request reports' },
  ],
  WAREHOUSE: [
    { to: '/bom',           icon: '📋', label: 'View BOM Requirements', desc: 'See material requirements raised by Production' },
    { to: '/stock',         icon: '📦', label: 'Stock Matching',         desc: 'Update available stock against BOM requirements' },
    { to: '/purchase-plan', icon: '📑', label: 'Purchase Plan',          desc: 'Create purchase plans for shortfall materials' },
    { to: '/status',        icon: '📊', label: 'Status',                 desc: 'Track status of purchase plans' },
  ],
  PURCHASE: [
    { to: '/purchase-plan',    icon: '📑', label: 'View Purchase Plans',    desc: 'View plans submitted by Warehouse' },
    { to: '/purchase-request', icon: '🎟', label: 'Raise Purchase Requests', desc: 'Generate purchase requests for Finance approval' },
    { to: '/status',           icon: '📊', label: 'Status',                  desc: 'Track purchase request status' },
    { to: '/reports',          icon: '📈', label: 'Reports',                 desc: 'Purchase plan and request reports' },
  ],
  FINANCE: [
    { to: '/approval', icon: '✅', label: 'Approve / Reject',   desc: 'Review and act on purchase requests' },
    { to: '/status',   icon: '📊', label: 'Status Overview',    desc: 'View all request statuses across the system' },
    { to: '/reports',  icon: '📈', label: 'Reports',            desc: 'Finance approval and pipeline reports' },
  ],
};

const DEPT_COLOR = { PRODUCTION: '#1976d2', WAREHOUSE: '#2e7d32', PURCHASE: '#6a1b9a', FINANCE: '#c62828' };

export default function Dashboard() {
  const { user } = useAuth();
  const modules = DEPT_MODULES[user?.department] || [];
  const color = DEPT_COLOR[user?.department] || '#1e3a5f';

  return (
    <div className="page">
      <div className="dept-banner">
        <div>
          <div className="dept-banner-title">Welcome, {user?.fullName || user?.email} 👋</div>
          <div className="dept-banner-sub">Here's what you can do from the {user?.department} department</div>
        </div>
        <div className="dept-badge-large" style={{ background: `${color}33`, color: '#fff', border: `1px solid ${color}66` }}>
          {user?.department}
        </div>
      </div>

      <div className="module-grid">
        {modules.map(m => (
          <Link to={m.to} key={m.to} className="module-card">
            <div className="module-icon">{m.icon}</div>
            <div className="module-title">{m.label}</div>
            <div className="module-desc">{m.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
