import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

function Stat({ label, value, cls = '' }) {
  return (
    <div className={`stat-tile ${cls}`}>
      <div className={`stat-value ${cls}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function Reports() {
  const [materialReport, setMaterialReport] = useState(null);
  const [planReport,     setPlanReport]     = useState(null);
  const [financeReport,  setFinanceReport]  = useState(null);
  const [pipelineReport, setPipelineReport] = useState(null);
  const [activeTab, setActiveTab] = useState('pipeline');

  useEffect(() => {
    api.get('/reports/material-requests').then(r => setMaterialReport(r.data)).catch(() => {});
    api.get('/reports/purchase-plans').then(r => setPlanReport(r.data)).catch(() => {});
    api.get('/reports/finance-approvals').then(r => setFinanceReport(r.data)).catch(() => {});
    api.get('/reports/pipeline').then(r => setPipelineReport(r.data)).catch(() => {});
  }, []);

  const tabs = [
    { key: 'pipeline',  label: '🔗 Pipeline (Full View)' },
    { key: 'material',  label: '📋 Material Requests'    },
    { key: 'plans',     label: '📑 Purchase Plans'       },
    { key: 'finance',   label: '💰 Finance Approvals'    },
  ];

  const pipeColor = (v) => {
    if (!v || v === 'NOT_ENTERED' || v === 'NOT_PLANNED' || v === 'NOT_RAISED') return 'pipe-missing';
    if (v === 'APPROVED' || v === 'FULLY_STOCKED') return 'pipe-approved';
    if (v === 'REJECTED') return 'pipe-rejected';
    return 'pipe-pending';
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📈 Reports Module</h2>
        <p className="page-subtitle">Material Requested vs Planned vs Approved — full procurement pipeline</p>
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button key={t.key} className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {/* ── PIPELINE REPORT (Req 10) ── */}
      {activeTab === 'pipeline' && pipelineReport && (
        <div className="card">
          <div className="stat-row">
            <Stat label="Total Materials Requested" value={pipelineReport.totalMaterials} cls="blue" />
            <Stat label="With Shortfall"            value={pipelineReport.withShortfall}  cls="orange" />
            <Stat label="Plans Created"             value={pipelineReport.totalPlanned}   />
            <Stat label="PRs Approved by Finance"   value={pipelineReport.totalApproved}  cls="green" />
          </div>
          <h4 style={{ margin: '0 0 14px', color: 'var(--primary)', fontSize: 14 }}>
            📊 Material → Stock → Plan → Purchase Request → Finance Decision
          </h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th><th>Customer</th><th>Material</th><th>Code</th>
                  <th>Required Qty</th><th>Avail Stock</th><th>Shortfall</th>
                  <th>Stock Status</th><th>Planned Qty</th><th>Plan Status</th>
                  <th>PR Status</th><th>Finance Remarks</th><th>Requested By</th>
                </tr>
              </thead>
              <tbody>
                {pipelineReport.pipeline?.map((row, i) => (
                  <tr key={i}>
                    <td><strong>{row.orderNumber}</strong></td>
                    <td>{row.customerName}</td>
                    <td>{row.materialName}</td>
                    <td><code style={{ fontSize: 11 }}>{row.materialCode}</code></td>
                    <td>{row.requiredQty} {row.unit}</td>
                    <td>{row.availableStock ?? '—'}</td>
                    <td className={row.shortfall > 0 ? 'pipe-rejected' : row.shortfall === 0 ? 'pipe-approved' : 'pipe-missing'}>
                      {row.shortfall ?? '—'}
                    </td>
                    <td><span className={`badge badge-${row.stockStatus?.toLowerCase()}`}>{row.stockStatus?.replace(/_/g, ' ')}</span></td>
                    <td>{row.plannedQty ?? '—'}</td>
                    <td><span className={pipeColor(row.planStatus)}>{row.planStatus?.replace(/_/g, ' ') || '—'}</span></td>
                    <td><span className={pipeColor(row.prStatus)}>{row.prStatus?.replace(/_/g, ' ') || '—'}</span></td>
                    <td>{row.financeRemarks || '—'}</td>
                    <td>{row.requestedBy}</td>
                  </tr>
                ))}
                {(!pipelineReport.pipeline || pipelineReport.pipeline.length === 0) && (
                  <tr className="empty-row"><td colSpan={13}>No data yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MATERIAL REQUESTS ── */}
      {activeTab === 'material' && materialReport && (
        <div className="card">
          <div className="stat-row">
            <Stat label="Total Materials Requested" value={materialReport.totalMaterialRequested} cls="blue" />
            <Stat label="Pending"                   value={materialReport.pendingRequests}          cls="orange" />
          </div>
          <h4 style={{ margin: '0 0 14px', color: 'var(--primary)', fontSize: 14 }}>Material Request Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['Material Code', 'Material Name', 'Order', 'Required Qty', 'Unit', 'Deadline', 'Status'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {materialReport.bomItems?.map(b => (
                  <tr key={b.id}>
                    <td><code style={{ fontSize: 11 }}>{b.materialCode}</code></td>
                    <td>{b.materialName}</td>
                    <td>{b.order?.orderNumber}</td>
                    <td>{b.requiredQty}</td>
                    <td>{b.unit}</td>
                    <td>{b.deadline}</td>
                    <td><Badge s={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PURCHASE PLANS ── */}
      {activeTab === 'plans' && planReport && (
        <div className="card">
          <div className="stat-row">
            <Stat label="Total Plans" value={planReport.totalPlanned} cls="blue" />
            <Stat label="Pending"     value={planReport.pendingPlans} cls="orange" />
          </div>
          <h4 style={{ margin: '0 0 14px', color: 'var(--primary)', fontSize: 14 }}>Purchase Plan Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['Material', 'Order', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {planReport.plans?.map(p => (
                  <tr key={p.id}>
                    <td>{p.bomItem?.materialName}</td>
                    <td>{p.bomItem?.order?.orderNumber}</td>
                    <td>{p.plannedQty}</td>
                    <td>{p.supplier}</td>
                    <td><Badge s={p.status} /></td>
                    <td>{p.createdAt?.substring(0, 16)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── FINANCE APPROVALS ── */}
      {activeTab === 'finance' && financeReport && (
        <div className="card">
          <div className="stat-row">
            <Stat label="Total Requests" value={financeReport.totalRequests} cls="blue" />
            <Stat label="Approved"       value={financeReport.approved}      cls="green" />
            <Stat label="Rejected"       value={financeReport.rejected}      cls="red" />
            <Stat label="Pending"        value={financeReport.pending}       cls="orange" />
          </div>
          <h4 style={{ margin: '0 0 14px', color: 'var(--primary)', fontSize: 14 }}>Finance Approval Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>{['PR Number', 'Material', 'Order', 'Status', 'Reviewed By', 'Remarks'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {financeReport.requests?.map(r => (
                  <tr key={r.id} className={r.status === 'APPROVED' ? 'row-green' : r.status === 'REJECTED' ? 'row-red' : ''}>
                    <td><strong>{r.requestNumber}</strong></td>
                    <td>{r.purchasePlan?.bomItem?.materialName}</td>
                    <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                    <td><Badge s={r.status} /></td>
                    <td>{r.reviewedBy?.fullName || r.reviewedBy?.email || '—'}</td>
                    <td>{r.financeRemarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
