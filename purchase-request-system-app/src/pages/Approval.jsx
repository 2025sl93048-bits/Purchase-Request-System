import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function Approval() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ purchaseRequestId: null, decision: 'APPROVE', remarks: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const handleAction = async (id, decision) => {
    const remarks = prompt(`Enter remarks for ${decision}:`);
    try {
      await api.put('/approval', { purchaseRequestId: id, decision, remarks: remarks || '' });
      setMsg(`Request ${decision}D successfully`);
      const r = await api.get('/purchase-request');
      setRequests(r.data);
    } catch { setMsg('Error processing approval'); }
  };

  const pending = requests.filter(r => r.status === 'PENDING');
  const processed = requests.filter(r => r.status !== 'PENDING');

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Finance Approval Module</h2>
      {msg && <p style={styles.msg}>{msg}</p>}

      <div style={styles.card}>
        <h3>Pending Approvals ({pending.length})</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['PR Number', 'Material', 'Order', 'Qty', 'Raised By', 'Raised At', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {pending.map(r => (
              <tr key={r.id}>
                <td style={styles.td}>{r.requestNumber}</td>
                <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                <td style={styles.td}>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                <td style={styles.td}>{r.purchasePlan?.plannedQty}</td>
                <td style={styles.td}>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                <td style={styles.td}>{r.raisedAt?.substring(0, 16)}</td>
                <td style={styles.td}>
                  <button onClick={() => handleAction(r.id, 'APPROVE')} style={styles.approveBtn}>Approve</button>
                  <button onClick={() => handleAction(r.id, 'REJECT')} style={styles.rejectBtn}>Reject</button>
                </td>
              </tr>
            ))}
            {pending.length === 0 && <tr><td colSpan={7} style={{ ...styles.td, textAlign: 'center', color: '#999' }}>No pending requests</td></tr>}
          </tbody>
        </table>
      </div>

      <div style={styles.card}>
        <h3>Processed Requests</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['PR Number', 'Material', 'Status', 'Reviewed By', 'Remarks', 'Reviewed At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {processed.map(r => (
              <tr key={r.id}>
                <td style={styles.td}>{r.requestNumber}</td>
                <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                <td style={styles.td}><span style={badge(r.status)}>{r.status}</span></td>
                <td style={styles.td}>{r.reviewedBy?.fullName || r.reviewedBy?.email}</td>
                <td style={styles.td}>{r.financeRemarks}</td>
                <td style={styles.td}>{r.reviewedAt?.substring(0, 16)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : '#ffcdd2', color: '#333' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  msg: { color: 'green', marginBottom: 12 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
  approveBtn: { padding: '4px 12px', background: '#388e3c', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, marginRight: 6 },
  rejectBtn: { padding: '4px 12px', background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
};
