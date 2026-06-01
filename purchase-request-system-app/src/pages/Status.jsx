import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function Status() {
  const [bomItems, setBomItems] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/purchase-plan').then(r => setPlans(r.data));
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const summary = (items, field = 'status') => {
    const counts = {};
    items.forEach(i => { const s = i[field]; counts[s] = (counts[s] || 0) + 1; });
    return counts;
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Status Overview</h2>

      <div style={styles.summaryRow}>
        {[
          { label: 'Material Requests (BOM)', count: bomItems.length, detail: summary(bomItems) },
          { label: 'Purchase Plans', count: plans.length, detail: summary(plans) },
          { label: 'Purchase Requests', count: requests.length, detail: summary(requests) },
        ].map(s => (
          <div key={s.label} style={styles.summaryCard}>
            <div style={styles.summaryLabel}>{s.label}</div>
            <div style={styles.summaryCount}>{s.count}</div>
            {Object.entries(s.detail).map(([k, v]) => (
              <div key={k} style={styles.summaryItem}><span style={badge(k)}>{k}</span> {v}</div>
            ))}
          </div>
        ))}
      </div>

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
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333', display: 'inline-block' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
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
