import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function PurchaseRequestPage() {
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/purchase-plan').then(r => setPlans(r.data));
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const raiseRequest = async (planId) => {
    try {
      await api.post(`/purchase-request/raise/${planId}`);
      setMsg('Purchase request raised successfully');
      const r = await api.get('/purchase-request');
      setRequests(r.data);
    } catch { setMsg('Error raising request'); }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Purchase Request Module</h2>
      {msg && <p style={styles.msg}>{msg}</p>}

      <div style={styles.card}>
        <h3>Purchase Plans — Raise Request</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['Order', 'Material', 'Planned Qty', 'Supplier', 'Plan Status', 'Action'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {plans.map(p => (
              <tr key={p.id}>
                <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                <td style={styles.td}>{p.bomItem?.materialName}</td>
                <td style={styles.td}>{p.plannedQty}</td>
                <td style={styles.td}>{p.supplier}</td>
                <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                <td style={styles.td}>
                  <button onClick={() => raiseRequest(p.id)} style={styles.actionBtn}>Raise PR</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={styles.card}>
        <h3>Purchase Requests</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['PR Number', 'Material', 'Order', 'Raised By', 'Status', 'Finance Remarks', 'Raised At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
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
                <td style={styles.td}>{r.raisedAt?.substring(0, 16)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  msg: { color: 'green', marginBottom: 12 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
  actionBtn: { padding: '4px 12px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
};
