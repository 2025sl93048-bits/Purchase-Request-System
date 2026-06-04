import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Status() {
  const { user } = useAuth();
  const dept = user?.department;

  const [bomItems, setBomItems] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (['PRODUCTION', 'WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept)) {
      api.get('/bom').then(r => setBomItems(r.data)).catch(() => {});
    }
    if (['WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept)) {
      api.get('/purchase-plan').then(r => setPlans(r.data)).catch(() => {});
    }
    if (['PURCHASE', 'FINANCE'].includes(dept)) {
      api.get('/purchase-request').then(r => setRequests(r.data)).catch(() => {});
    }
  }, [dept]);

  const summary = (items, field = 'status') => {
    const counts = {};
    items.forEach(i => { const s = i[field]; counts[s] = (counts[s] || 0) + 1; });
    return counts;
  };

  // Filter data relevant to the logged-in user's department
  const myBomItems = dept === 'PRODUCTION'
    ? bomItems.filter(b => b.createdBy?.email === user?.email)
    : bomItems;

  const myPlans = dept === 'WAREHOUSE'
    ? plans.filter(p => p.createdBy?.email === user?.email)
    : plans;

  const myRequests = dept === 'PURCHASE'
    ? requests.filter(r => r.raisedBy?.email === user?.email)
    : requests;

  // Build summary cards based on what's relevant for each department
  const summaryCards = [];
  if (['PRODUCTION', 'WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept)) {
    summaryCards.push({ label: dept === 'PRODUCTION' ? 'My Material Requests (BOM)' : 'Material Requests (BOM)', count: myBomItems.length, detail: summary(myBomItems) });
  }
  if (['WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept)) {
    summaryCards.push({ label: dept === 'WAREHOUSE' ? 'My Purchase Plans' : 'Purchase Plans', count: myPlans.length, detail: summary(myPlans) });
  }
  if (['PURCHASE', 'FINANCE'].includes(dept)) {
    summaryCards.push({ label: dept === 'PURCHASE' ? 'My Purchase Requests' : 'Purchase Requests', count: myRequests.length, detail: summary(myRequests) });
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Status Overview</h2>
      <p style={styles.deptBadge}>Department: <strong>{dept}</strong></p>

      <div style={styles.summaryRow}>
        {summaryCards.map(s => (
          <div key={s.label} style={styles.summaryCard}>
            <div style={styles.summaryLabel}>{s.label}</div>
            <div style={styles.summaryCount}>{s.count}</div>
            {Object.entries(s.detail).map(([k, v]) => (
              <div key={k} style={styles.summaryItem}><span style={badge(k)}>{k}</span> {v}</div>
            ))}
          </div>
        ))}
      </div>

      {/* Production: show their BOM submissions */}
      {dept === 'PRODUCTION' && (
        <div style={styles.card}>
          <h3>My Material Requests (BOM)</h3>
          <table style={styles.table}>
            <thead>
              <tr>{['Order', 'Material Code', 'Material Name', 'Required Qty', 'Unit', 'Deadline', 'Status'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {myBomItems.map(b => (
                <tr key={b.id}>
                  <td style={styles.td}>{b.order?.orderNumber}</td>
                  <td style={styles.td}>{b.materialCode}</td>
                  <td style={styles.td}>{b.materialName}</td>
                  <td style={styles.td}>{b.requiredQty}</td>
                  <td style={styles.td}>{b.unit}</td>
                  <td style={styles.td}>{b.deadline}</td>
                  <td style={styles.td}><span style={badge(b.status)}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Warehouse: show their purchase plans */}
      {dept === 'WAREHOUSE' && (
        <div style={styles.card}>
          <h3>My Purchase Plans</h3>
          <table style={styles.table}>
            <thead>
              <tr>{['Material', 'Order', 'Required Qty', 'Available Stock', 'Shortfall', 'Supplier', 'Status'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {myPlans.map(p => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.bomItem?.materialName}</td>
                  <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}>{p.bomItem?.requiredQty}</td>
                  <td style={styles.td}>{p.availableStock}</td>
                  <td style={styles.td}>{p.shortfall}</td>
                  <td style={styles.td}>{p.supplierName || '-'}</td>
                  <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Purchase: show their raised purchase requests */}
      {dept === 'PURCHASE' && (
        <div style={styles.card}>
          <h3>My Purchase Requests</h3>
          <table style={styles.table}>
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Status', 'Finance Remarks', 'Last Updated'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {myRequests.map(r => (
                <tr key={r.id}>
                  <td style={styles.td}>{r.requestNumber}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}><span style={badge(r.status)}>{r.status}</span></td>
                  <td style={styles.td}>{r.financeRemarks || '-'}</td>
                  <td style={styles.td}>{(r.reviewedAt || r.raisedAt)?.substring(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Finance: see all purchase requests to track approvals */}
      {dept === 'FINANCE' && (
        <div style={styles.card}>
          <h3>All Purchase Requests Status</h3>
          <table style={styles.table}>
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Raised By', 'Status', 'Finance Remarks', 'Last Updated'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id}>
                  <td style={styles.td}>{r.requestNumber}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                  <td style={styles.td}><span style={badge(r.status)}>{r.status}</span></td>
                  <td style={styles.td}>{r.financeRemarks || '-'}</td>
                  <td style={styles.td}>{(r.reviewedAt || r.raisedAt)?.substring(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333', display: 'inline-block' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 8 },
  deptBadge: { fontSize: 13, color: '#555', marginBottom: 20 },
  summaryRow: { display: 'flex', gap: 20, marginBottom: 24 },
  summaryCard: { flex: 1, background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 20 },
  summaryLabel: { fontSize: 13, color: '#666', marginBottom: 4 },
  summaryCount: { fontSize: 32, fontWeight: 700, color: '#1e3a5f', marginBottom: 8 },
  summaryItem: { fontSize: 13, marginBottom: 4 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
};
