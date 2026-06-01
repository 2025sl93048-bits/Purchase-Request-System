import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const deptModules = {
  PRODUCTION: [
    { to: '/bom', label: 'BOM / MRP Entry', desc: 'Enter Bill of Materials and Material Requirements Plan for orders' },
    { to: '/status', label: 'View Status', desc: 'Check status of your material requests' },
    { to: '/reports', label: 'Reports', desc: 'View material request reports' },
  ],
  WAREHOUSE: [
    { to: '/bom', label: 'View BOM Requirements', desc: 'See material requirements raised by production' },
    { to: '/stock', label: 'Stock Matching', desc: 'Update available stock against BOM requirements' },
    { to: '/purchase-plan', label: 'Purchase Plan', desc: 'Create purchase plan for shortfall materials' },
    { to: '/status', label: 'Status', desc: 'Track status of purchase plans' },
  ],
  PURCHASE: [
    { to: '/purchase-plan', label: 'View Purchase Plans', desc: 'View plans submitted by warehouse' },
    { to: '/purchase-request', label: 'Raise Purchase Requests', desc: 'Generate purchase requests for finance approval' },
    { to: '/status', label: 'Status', desc: 'Track purchase request status' },
    { to: '/reports', label: 'Reports', desc: 'Purchase plan and request reports' },
  ],
  FINANCE: [
    { to: '/approval', label: 'Approve / Reject Requests', desc: 'Review and take action on purchase requests' },
    { to: '/status', label: 'Status', desc: 'View all request statuses' },
    { to: '/reports', label: 'Reports', desc: 'Finance approval reports' },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const modules = deptModules[user?.department] || [];

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Welcome, {user?.fullName || user?.email}</h2>
      <p style={styles.sub}>Department: <strong>{user?.department}</strong></p>
      <div style={styles.grid}>
        {modules.map(m => (
          <Link to={m.to} key={m.to} style={styles.card}>
            <h3 style={styles.cardTitle}>{m.label}</h3>
            <p style={styles.cardDesc}>{m.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 4 },
  sub: { color: '#555', marginBottom: 24 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, textDecoration: 'none', transition: 'box-shadow 0.2s', boxShadow: '0 1px 4px #0001' },
  cardTitle: { color: '#1e3a5f', margin: '0 0 8px', fontSize: 16 },
  cardDesc: { color: '#666', fontSize: 13, margin: 0 },
};
