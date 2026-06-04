import { useState, useEffect, useMemo } from 'react';
import api from '../api/axiosInstance';

export default function PurchaseRequestPage() {
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('ALL');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/purchase-plan').then(r => setPlans(r.data));
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  // Set of plan IDs that already have a PR raised
  const raisedPlanIds = useMemo(() => new Set(requests.map(r => r.purchasePlan?.id)), [requests]);

  // Unique orders extracted from plans for the filter dropdown
  const orders = useMemo(() => {
    const seen = new Set();
    return plans
      .map(p => p.bomItem?.order)
      .filter(o => o && !seen.has(o.id) && seen.add(o.id));
  }, [plans]);

  const filteredPlans = selectedOrder === 'ALL'
    ? plans
    : plans.filter(p => String(p.bomItem?.order?.id) === selectedOrder);

  const filteredRequests = selectedOrder === 'ALL'
    ? requests
    : requests.filter(r => String(r.purchasePlan?.bomItem?.order?.id) === selectedOrder);

  const raiseRequest = async (planId) => {
    try {
      await api.post(`/purchase-request/raise/${planId}`);
      setMsg('Purchase request raised successfully.');
      const [pr, pl] = await Promise.all([api.get('/purchase-request'), api.get('/purchase-plan')]);
      setRequests(pr.data);
      setPlans(pl.data);
    } catch { setMsg('Error raising request.'); }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Purchase Request Module</h2>

      <div style={styles.filterRow}>
        <label style={styles.filterLabel}>Filter by Order:</label>
        <select style={styles.filterSelect} value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)}>
          <option value="ALL">All Orders</option>
          {orders.map(o => (
            <option key={o.id} value={String(o.id)}>{o.orderNumber} — {o.customerName}</option>
          ))}
        </select>
      </div>

      {msg && <p style={styles.msg}>{msg}</p>}

      <div style={styles.card}>
        <h3>Purchase Plans — Raise Request</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['Order', 'Material', 'Planned Qty', 'Supplier', 'Plan Status', 'Action'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filteredPlans.length === 0
              ? <tr><td colSpan={6} style={{ ...styles.td, color: '#999', textAlign: 'center' }}>No plans found.</td></tr>
              : filteredPlans.map(p => {
                const alreadyRaised = raisedPlanIds.has(p.id);
                return (
                  <tr key={p.id}>
                    <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                    <td style={styles.td}>{p.bomItem?.materialName}</td>
                    <td style={styles.td}>{p.plannedQty}</td>
                    <td style={styles.td}>{p.supplier}</td>
                    <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                    <td style={styles.td}>
                      {alreadyRaised
                        ? <span style={styles.raisedTag}>PR Raised</span>
                        : <button onClick={() => raiseRequest(p.id)} style={styles.actionBtn}>Raise PR</button>
                      }
                    </td>
                  </tr>
                );
              })
            }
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
            {filteredRequests.length === 0
              ? <tr><td colSpan={7} style={{ ...styles.td, color: '#999', textAlign: 'center' }}>No requests found.</td></tr>
              : filteredRequests.map(r => (
                <tr key={r.id}>
                  <td style={styles.td}>{r.requestNumber}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                  <td style={styles.td}><span style={badge(r.status)}>{r.status}</span></td>
                  <td style={styles.td}>{r.financeRemarks || '-'}</td>
                  <td style={styles.td}>{r.raisedAt?.substring(0, 16)}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 16 },
  filterRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  filterLabel: { fontSize: 14, fontWeight: 600, color: '#333' },
  filterSelect: { padding: '7px 12px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14, minWidth: 260 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  msg: { color: 'green', marginBottom: 12 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
  actionBtn: { padding: '4px 12px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
  raisedTag: { padding: '4px 12px', background: '#e8f5e9', color: '#2e7d32', borderRadius: 4, fontSize: 12, fontWeight: 600 },
};
