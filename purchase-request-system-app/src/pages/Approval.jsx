import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function Approval() {
  const [requests, setRequests] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

  useEffect(() => {
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const handleAction = async (id, decision) => {
    try {
      await api.put('/approval', { purchaseRequestId: id, decision, remarks: remarks[id] || '' });
      setMsg(`Request ${decision === 'APPROVE' ? 'approved' : 'rejected'} successfully`);
      setMsgType('success');
      const r = await api.get('/purchase-request');
      setRequests(r.data);
      setRemarks(prev => { const n = { ...prev }; delete n[id]; return n; });
    } catch {
      setMsg('Error processing approval');
      setMsgType('error');
    }
  };

  const pending   = requests.filter(r => r.status === 'PENDING');
  const processed = requests.filter(r => r.status !== 'PENDING');

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">💰 Finance Approval Module</h2>
        <p className="page-subtitle">Review and act on pending purchase requests</p>
      </div>

      {msg && <div className={`msg-${msgType}`}>{msg}</div>}

      <div className="stat-row">
        <div className="stat-tile orange">
          <div className="stat-value orange">{pending.length}</div>
          <div className="stat-label">Awaiting Review</div>
        </div>
        <div className="stat-tile green">
          <div className="stat-value green">{processed.filter(r => r.status === 'APPROVED').length}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-tile red">
          <div className="stat-value red">{processed.filter(r => r.status === 'REJECTED').length}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">⏳</span> Pending Approvals ({pending.length})</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {['PR Number', 'Material', 'Order', 'Planned Qty', 'Raised By', 'Raised At', 'Remarks', 'Action'].map(h =>
                  <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {pending.map(r => (
                <tr key={r.id} className="row-yellow">
                  <td><strong>{r.requestNumber}</strong></td>
                  <td>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td>{r.purchasePlan?.plannedQty}</td>
                  <td>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                  <td>{r.raisedAt?.substring(0, 16)}</td>
                  <td>
                    <input
                      className="approval-input"
                      placeholder="Add remarks…"
                      value={remarks[r.id] || ''}
                      onChange={e => setRemarks(prev => ({ ...prev, [r.id]: e.target.value }))}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleAction(r.id, 'APPROVE')}>✓ Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleAction(r.id, 'REJECT')}>✗ Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {pending.length === 0 && (
                <tr className="empty-row"><td colSpan={8}>🎉 No pending requests — all caught up!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">✅</span> Processed Requests ({processed.length})</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Status', 'Reviewed By', 'Remarks', 'Reviewed At'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {processed.map(r => (
                <tr key={r.id} className={r.status === 'APPROVED' ? 'row-green' : 'row-red'}>
                  <td><strong>{r.requestNumber}</strong></td>
                  <td>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.reviewedBy?.fullName || r.reviewedBy?.email}</td>
                  <td>{r.financeRemarks || '—'}</td>
                  <td>{r.reviewedAt?.substring(0, 16)}</td>
                </tr>
              ))}
              {processed.length === 0 && <tr className="empty-row"><td colSpan={7}>No processed requests yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
