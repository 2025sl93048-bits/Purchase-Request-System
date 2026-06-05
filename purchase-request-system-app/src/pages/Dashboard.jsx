import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const DEPT_MODULES = {
  PRODUCTION: [
    { to: '/bom',     icon: '📋', label: 'BOM / MRP Entry',     desc: 'Enter Bill of Materials and MRP for customer orders', color: '#1d4ed8' },
    { to: '/status',  icon: '📊', label: 'My Status',            desc: 'Track the status of your material requests',          color: '#0369a1' },
    { to: '/reports', icon: '📈', label: 'Reports',              desc: 'View material request reports and analytics',         color: '#6d28d9' },
  ],
  WAREHOUSE: [
    { to: '/bom',           icon: '📋', label: 'View BOM',         desc: 'See material requirements from Production',      color: '#1d4ed8' },
    { to: '/stock',         icon: '📦', label: 'Stock Matching',    desc: 'Update stock against BOM and compute shortfall', color: '#059669' },
    { to: '/purchase-plan', icon: '📑', label: 'Purchase Plan',     desc: 'Create plans for shortfall materials',           color: '#b45309' },
    { to: '/status',        icon: '📊', label: 'Status',            desc: 'Track status of your purchase plans',            color: '#0369a1' },
  ],
  PURCHASE: [
    { to: '/purchase-plan',    icon: '📑', label: 'View Plans',         desc: 'View purchase plans from Warehouse',              color: '#b45309' },
    { to: '/purchase-request', icon: '🎟', label: 'Purchase Requests',  desc: 'Raise purchase requests for Finance approval',     color: '#7c3aed' },
    { to: '/status',           icon: '📊', label: 'Status',             desc: 'Track your purchase request status',               color: '#0369a1' },
    { to: '/reports',          icon: '📈', label: 'Reports',            desc: 'Purchase plan and request analytics',              color: '#6d28d9' },
  ],
  FINANCE: [
    { to: '/approval', icon: '✅', label: 'Approve / Reject', desc: 'Review and act on purchase requests',          color: '#059669' },
    { to: '/status',   icon: '📊', label: 'Status Overview', desc: 'View all request statuses across the system',  color: '#0369a1' },
    { to: '/reports',  icon: '📈', label: 'Reports',         desc: 'Finance approval and pipeline analytics',       color: '#6d28d9' },
  ],
};

const DEPT_GRADIENT = {
  PRODUCTION: 'linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 100%)',
  WAREHOUSE:  'linear-gradient(135deg, #1e3a5f 0%, #059669 100%)',
  PURCHASE:   'linear-gradient(135deg, #1e3a5f 0%, #7c3aed 100%)',
  FINANCE:    'linear-gradient(135deg, #1e3a5f 0%, #dc2626 100%)',
};

const TIME_GREETING = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const { user }   = useAuth();
  const modules    = DEPT_MODULES[user?.department] || [];
  const gradient   = DEPT_GRADIENT[user?.department] || DEPT_GRADIENT.PRODUCTION;

  return (
    <div className="page">
      {/* Hero banner */}
      <div className="dept-banner" style={{ background: gradient, backgroundSize: '200% 200%' }}>
        <div>
          <div className="dept-banner-title">{TIME_GREETING()}, {user?.fullName?.split(' ')[0] || 'User'} 👋</div>
          <div className="dept-banner-sub">
            {user?.email} · {modules.length} module{modules.length !== 1 ? 's' : ''} available
          </div>
        </div>
        <div className="dept-badge-large">{user?.department}</div>
      </div>

      {/* Module grid */}
      <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-hint)', textTransform: 'uppercase', letterSpacing: '.6px' }}>
        Modules
      </div>
      <div className="module-grid">
        {modules.map((m, i) => (
          <Link to={m.to} key={m.to} className="module-card"
            style={{ animationDelay: `${i * .07 + .05}s` }}>
            <div className="module-icon" style={{ background: `${m.color}18`, color: m.color }}>
              {m.icon}
            </div>
            <div className="module-title">{m.label}</div>
            <div className="module-desc">{m.desc}</div>
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: m.color, fontWeight: 600 }}>
              Open <span style={{ fontSize: 14 }}>→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
