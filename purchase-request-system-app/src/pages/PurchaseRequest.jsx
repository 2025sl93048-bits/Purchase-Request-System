import { useState, useEffect, useMemo } from 'react';
import api from '../api/axiosInstance';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

export default function PurchaseRequestPage() {
  const [plans,         setPlans]         = useState([]);
  const [requests,      setRequests]      = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('ALL');
  const [msg,           setMsg]           = useState('');
  const [msgType,       setMsgType]       = useState('success');

  useEffect(() => {
    api.get('/purchase-plan').then(r => setPlans(r.data));
    api.get('/purchase-request').then(r => setRequests(r.data));
  }, []);

  const raisedPlanIds = useMemo(() => new Set(requests.map(r => r.purchasePlan?.id)), [requests]);

  const orders = useMemo(() => {
    const seen = new Set();
    return plans.map(p => p.bomItem?.order).filter(o => o && !seen.has(o.id) && seen.add(o.id));
  }, [plans]);

  const filteredPlans    = selectedOrder === 'ALL' ? plans    : plans.filter(p => String(p.bomItem?.order?.id) === selectedOrder);
  const filteredRequests = selectedOrder === 'ALL' ? requests : requests.filter(r => String(r.purchasePlan?.bomItem?.order?.id) === selectedOrder);

  const raiseRequest = async (planId) => {
    try {
      await api.post(`/purchase-request/raise/${planId}`);
      setMsg('Purchase request raised successfully.'); setMsgType('success');
      const [pr, pl] = await Promise.all([api.get('/purchase-request'), api.get('/purchase-plan')]);
      setRequests(pr.data); setPlans(pl.data);
    } catch { setMsg('Error raising request.'); setMsgType('error'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">🎟 Purchase Request Module</h2>
        <p className="page-subtitle">Raise purchase requests from warehouse plans for Finance approval</p>
      </div>

      <div className="filter-bar">
        <span className="filter-label">Filter by Order:</span>
        <select className="filter-select" value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)}>
          <option value="ALL">All Orders</option>
          {orders.map(o => <option key={o.id} value={String(o.id)}>{o.orderNumber} — {o.customerName}</option>)}
        </select>
      </div>

      {msg && <div className={`msg-${msgType}`}>{msg}</div>}

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">📑</span> Purchase Plans — Raise Request</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['Order', 'Material', 'Planned Qty', 'Supplier', 'Plan Status', 'Action'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filteredPlans.length === 0
                ? <tr className="empty-row"><td colSpan={6}>No plans found.</td></tr>
                : filteredPlans.map(p => {
                  const alreadyRaised = raisedPlanIds.has(p.id);
                  return (
                    <tr key={p.id} className={alreadyRaised ? 'row-green' : ''}>
                      <td>{p.bomItem?.order?.orderNumber}</td>
                      <td>{p.bomItem?.materialName}</td>
                      <td>{p.plannedQty}</td>
                      <td>{p.supplier}</td>
                      <td><Badge s={p.status} /></td>
                      <td>
                        {alreadyRaised
                          ? <span className="badge badge-approved">✓ PR Raised</span>
                          : <button className="btn btn-primary btn-sm" onClick={() => raiseRequest(p.id)}>Raise PR</button>
                        }
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">🎟</span> Purchase Requests ({filteredRequests.length})</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Raised By', 'Status', 'Finance Remarks', 'Raised At'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filteredRequests.length === 0
                ? <tr className="empty-row"><td colSpan={7}>No requests found.</td></tr>
                : filteredRequests.map(r => (
                  <tr key={r.id} className={r.status === 'APPROVED' ? 'row-green' : r.status === 'REJECTED' ? 'row-red' : ''}>
                    <td><strong>{r.requestNumber}</strong></td>
                    <td>{r.purchasePlan?.bomItem?.materialName}</td>
                    <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                    <td>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                    <td><Badge s={r.status} /></td>
                    <td>{r.financeRemarks || '—'}</td>
                    <td>{r.raisedAt?.substring(0, 16)}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
