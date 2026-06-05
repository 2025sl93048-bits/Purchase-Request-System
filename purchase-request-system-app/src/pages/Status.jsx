import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

export default function Status() {
  const { user } = useAuth();
  const dept = user?.department;

  const [bomItems,  setBomItems]  = useState([]);
  const [plans,     setPlans]     = useState([]);
  const [requests,  setRequests]  = useState([]);

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data)).catch(() => {});
    if (['WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept)) {
      api.get('/purchase-plan').then(r => setPlans(r.data)).catch(() => {});
    }
    if (['PURCHASE', 'FINANCE'].includes(dept)) {
      api.get('/purchase-request').then(r => setRequests(r.data)).catch(() => {});
    }
  }, [dept]);

  const myBomItems  = dept === 'PRODUCTION' ? bomItems.filter(b => b.createdBy?.email === user?.email) : bomItems;
  const myPlans     = dept === 'WAREHOUSE'  ? plans.filter(p => p.createdBy?.email === user?.email) : plans;
  const myRequests  = dept === 'PURCHASE'   ? requests.filter(r => r.raisedBy?.email === user?.email) : requests;

  const countBy = (arr, key = 'status') => arr.reduce((m, i) => { m[i[key]] = (m[i[key]] || 0) + 1; return m; }, {});

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📊 Status Overview</h2>
        <p className="page-subtitle">Current workflow status for the <strong>{dept}</strong> department</p>
      </div>

      {/* Summary tiles */}
      <div className="stat-row">
        <div className="stat-tile blue">
          <div className="stat-value">{myBomItems.length}</div>
          <div className="stat-label">{dept === 'PRODUCTION' ? 'My ' : ''}Material Requests</div>
        </div>
        {['WAREHOUSE', 'PURCHASE', 'FINANCE'].includes(dept) && (
          <div className="stat-tile">
            <div className="stat-value">{myPlans.length}</div>
            <div className="stat-label">{dept === 'WAREHOUSE' ? 'My ' : ''}Purchase Plans</div>
          </div>
        )}
        {['PURCHASE', 'FINANCE'].includes(dept) && (
          <>
            <div className="stat-tile orange">
              <div className="stat-value orange">{myRequests.filter(r => r.status === 'PENDING').length}</div>
              <div className="stat-label">Pending PRs</div>
            </div>
            <div className="stat-tile green">
              <div className="stat-value green">{myRequests.filter(r => r.status === 'APPROVED').length}</div>
              <div className="stat-label">Approved PRs</div>
            </div>
            <div className="stat-tile red">
              <div className="stat-value red">{myRequests.filter(r => r.status === 'REJECTED').length}</div>
              <div className="stat-label">Rejected PRs</div>
            </div>
          </>
        )}
      </div>

      {/* Production: their BOM submissions */}
      {dept === 'PRODUCTION' && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">📋</span> My Material Requests (BOM)</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['Order', 'Material Code', 'Material Name', 'Required Qty', 'Unit', 'Deadline', 'Status'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {myBomItems.map(b => (
                  <tr key={b.id}>
                    <td>{b.order?.orderNumber}</td>
                    <td>{b.materialCode}</td>
                    <td>{b.materialName}</td>
                    <td>{b.requiredQty}</td>
                    <td>{b.unit}</td>
                    <td>{b.deadline}</td>
                    <td><Badge s={b.status} /></td>
                  </tr>
                ))}
                {myBomItems.length === 0 && <tr className="empty-row"><td colSpan={7}>No BOM entries yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Warehouse: their purchase plans */}
      {dept === 'WAREHOUSE' && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">📑</span> My Purchase Plans</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['Material', 'Order', 'Required Qty', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {myPlans.map(p => (
                  <tr key={p.id}>
                    <td>{p.bomItem?.materialName}</td>
                    <td>{p.bomItem?.order?.orderNumber}</td>
                    <td>{p.bomItem?.requiredQty}</td>
                    <td>{p.plannedQty}</td>
                    <td>{p.supplier || '—'}</td>
                    <td><Badge s={p.status} /></td>
                    <td>{p.createdAt?.substring(0, 16)}</td>
                  </tr>
                ))}
                {myPlans.length === 0 && <tr className="empty-row"><td colSpan={7}>No plans created yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Purchase: their raised requests */}
      {dept === 'PURCHASE' && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">🎟</span> My Purchase Requests</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['PR Number', 'Material', 'Order', 'Status', 'Finance Remarks', 'Last Updated'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {myRequests.map(r => (
                  <tr key={r.id} className={r.status === 'APPROVED' ? 'row-green' : r.status === 'REJECTED' ? 'row-red' : ''}>
                    <td><strong>{r.requestNumber}</strong></td>
                    <td>{r.purchasePlan?.bomItem?.materialName}</td>
                    <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                    <td><Badge s={r.status} /></td>
                    <td>{r.financeRemarks || '—'}</td>
                    <td>{(r.reviewedAt || r.raisedAt)?.substring(0, 16)}</td>
                  </tr>
                ))}
                {myRequests.length === 0 && <tr className="empty-row"><td colSpan={6}>No requests raised yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Finance: all requests across the system */}
      {dept === 'FINANCE' && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">✅</span> All Purchase Requests</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['PR Number', 'Material', 'Order', 'Raised By', 'Status', 'Finance Remarks', 'Last Updated'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id} className={r.status === 'APPROVED' ? 'row-green' : r.status === 'REJECTED' ? 'row-red' : ''}>
                    <td><strong>{r.requestNumber}</strong></td>
                    <td>{r.purchasePlan?.bomItem?.materialName}</td>
                    <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                    <td>{r.raisedBy?.fullName || r.raisedBy?.email}</td>
                    <td><Badge s={r.status} /></td>
                    <td>{r.financeRemarks || '—'}</td>
                    <td>{(r.reviewedAt || r.raisedAt)?.substring(0, 16)}</td>
                  </tr>
                ))}
                {requests.length === 0 && <tr className="empty-row"><td colSpan={7}>No requests found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
