import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function Approval() {
  const [requests, setRequests] = useState([]);
  const [remarks,  setRemarks]  = useState({});
  const [msg,      setMsg]      = useState('');
  const [msgType,  setMsgType]  = useState('success');
  const [loading,  setLoading]  = useState({});

  useEffect(() => {
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const handleAction = async (id, decision) => {
    setLoading(prev => ({ ...prev, [id]: decision }));
    try {
      await api.put('/approval', { purchaseRequestId: id, decision, remarks: remarks[id] || '' });
      setMsg(`Request ${decision === 'APPROVE' ? 'approved ✓' : 'rejected ✗'} successfully`);
      setMsgType(decision === 'APPROVE' ? 'success' : 'error');
      const r = await api.get('/purchase-request');
      setRequests(r.data);
      setRemarks(prev => { const n = { ...prev }; delete n[id]; return n; });
    } catch {
      setMsg('Error processing approval'); setMsgType('error');
    } finally {
      setLoading(prev => { const n = { ...prev }; delete n[id]; return n; });
    }
  };

  const pending   = requests.filter(r => r.status === 'PENDING');
  const approved  = requests.filter(r => r.status === 'APPROVED');
  const rejected  = requests.filter(r => r.status === 'REJECTED');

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
          <div className="stat-label">⏳ Awaiting Review</div>
        </div>
        <div className="stat-tile green">
          <div className="stat-value green">{approved.length}</div>
          <div className="stat-label">✓ Approved</div>
        </div>
        <div className="stat-tile red">
          <div className="stat-value red">{rejected.length}</div>
          <div className="stat-label">✗ Rejected</div>
        </div>
        <div className="stat-tile blue">
          <div className="stat-value">{requests.length}</div>
          <div className="stat-label">Total Requests</div>
        </div>
      </div>

      {/* Pending */}
      <div className="card">
        <h3 className="card-title">
          <span className="card-title-icon">⏳</span>
          Pending Approvals
          {pending.length > 0 && (
            <span style={{ marginLeft: 6, background: '#fef3c7', color: '#b45309', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 700, animation: 'badgePop .4s ease both' }}>
              {pending.length} pending
            </span>
          )}
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Planned Qty', 'Raised By', 'Raised At', 'Your Remarks', 'Action'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {pending.map((r, i) => (
                <tr key={r.id} className="row-yellow" style={{ animationDelay: `${i * .05}s` }}>
                  <td><strong style={{ color: 'var(--primary)', letterSpacing: '.3px' }}>{r.requestNumber}</strong></td>
                  <td>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td><strong>{r.purchasePlan?.plannedQty}</strong></td>
                  <td>
                    <div style={{ fontSize: 13 }}>{r.raisedBy?.fullName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-hint)' }}>{r.raisedBy?.email}</div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.raisedAt?.substring(0, 16)}</td>
                  <td>
                    <input className="approval-input"
                      placeholder="Add remarks before deciding…"
                      value={remarks[r.id] || ''}
                      onChange={e => setRemarks(prev => ({ ...prev, [r.id]: e.target.value }))}
                      style={{ minWidth: 180 }}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm"
                        disabled={!!loading[r.id]}
                        onClick={() => handleAction(r.id, 'APPROVE')}>
                        {loading[r.id] === 'APPROVE' ? '…' : '✓ Approve'}
                      </button>
                      <button className="btn btn-danger btn-sm"
                        disabled={!!loading[r.id]}
                        onClick={() => handleAction(r.id, 'REJECT')}>
                        {loading[r.id] === 'REJECT' ? '…' : '✗ Reject'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pending.length === 0 && (
                <tr className="empty-row">
                  <td colSpan={8}>🎉 All caught up — no pending requests!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Processed */}
      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">📋</span> Processed Requests ({approved.length + rejected.length})</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Status', 'Reviewed By', 'Remarks', 'Reviewed At'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[...approved, ...rejected].map((r, i) => (
                <tr key={r.id}
                  className={r.status === 'APPROVED' ? 'row-green' : 'row-red'}
                  style={{ animationDelay: `${i * .04}s` }}>
                  <td><strong>{r.requestNumber}</strong></td>
                  <td>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.reviewedBy?.fullName || r.reviewedBy?.email}</td>
                  <td>{r.financeRemarks || '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.reviewedAt?.substring(0, 16)}</td>
                </tr>
              ))}
              {approved.length + rejected.length === 0 && (
                <tr className="empty-row"><td colSpan={7}>No processed requests yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
