import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

function StatTile({ label, value, cls = '', delay = 0 }) {
  return (
    <div className={`stat-tile ${cls}`} style={{ animationDelay: `${delay}s` }}>
      <div className={`stat-value ${cls}`}>{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

const pipeColor = (v) => {
  if (!v || v === 'NOT_ENTERED' || v === 'NOT_PLANNED' || v === 'NOT_RAISED') return 'pipe-missing';
  if (v === 'APPROVED' || v === 'FULLY_STOCKED') return 'pipe-approved';
  if (v === 'REJECTED') return 'pipe-rejected';
  return 'pipe-pending';
};

export default function Reports() {
  const [materialReport, setMaterialReport] = useState(null);
  const [planReport,     setPlanReport]     = useState(null);
  const [financeReport,  setFinanceReport]  = useState(null);
  const [pipelineReport, setPipelineReport] = useState(null);
  const [activeTab, setActiveTab]           = useState('pipeline');
  const [loading,   setLoading]             = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/material-requests'),
      api.get('/reports/purchase-plans'),
      api.get('/reports/finance-approvals'),
      api.get('/reports/pipeline'),
    ]).then(([m, p, f, pipe]) => {
      setMaterialReport(m.data);
      setPlanReport(p.data);
      setFinanceReport(f.data);
      setPipelineReport(pipe.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'pipeline', label: '🔗 Full Pipeline', desc: 'End-to-end cross-reference' },
    { key: 'material', label: '📋 Material Requests' },
    { key: 'plans',    label: '📑 Purchase Plans' },
    { key: 'finance',  label: '💰 Finance Approvals' },
  ];

  if (loading) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
      <div style={{ textAlign: 'center', color: 'var(--text-hint)' }}>
        <div style={{ fontSize: 32, marginBottom: 12, animation: 'spinSlow 1s linear infinite', display: 'inline-block' }}>⚙️</div>
        <div style={{ fontSize: 14 }}>Loading reports…</div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📈 Reports Module</h2>
        <p className="page-subtitle">Material Requested → Planned → Approved — full procurement analytics</p>
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button key={t.key} className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {/* ── PIPELINE ── */}
      {activeTab === 'pipeline' && pipelineReport && (
        <div className="card" style={{ animation: 'fadeIn .3s ease both' }}>
          <div className="stat-row">
            <StatTile label="Materials Requested"  value={pipelineReport.totalMaterials} cls="blue"   delay={.05} />
            <StatTile label="With Shortfall"        value={pipelineReport.withShortfall}  cls="orange" delay={.10} />
            <StatTile label="Plans Created"         value={pipelineReport.totalPlanned}   cls="purple" delay={.15} />
            <StatTile label="Approved by Finance"   value={pipelineReport.totalApproved}  cls="green"  delay={.20} />
          </div>

          <div style={{ marginBottom: 14, padding: '10px 14px', background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', borderRadius: 8, border: '1px solid #bae6fd', fontSize: 12.5, color: '#0369a1', fontWeight: 500 }}>
            ℹ️ This cross-reference report (Requirement 10) shows each material's full journey: <strong>Production BOM → Warehouse Stock → Purchase Plan → Purchase Request → Finance Decision</strong>
          </div>

          <div className="table-wrap">
            <table className="data-table" style={{ minWidth: 1100 }}>
              <thead>
                <tr>
                  <th>Order</th><th>Customer</th><th>Material</th><th>Code</th>
                  <th>Required</th><th>In Stock</th><th>Shortfall</th>
                  <th>Stock Status</th><th>Planned Qty</th><th>Plan Status</th>
                  <th>PR Status</th><th>Finance Remarks</th><th>Requested By</th>
                </tr>
              </thead>
              <tbody>
                {pipelineReport.pipeline?.map((row, i) => (
                  <tr key={i} style={{ animationDelay: `${i * .04}s` }}>
                    <td><strong style={{ color: 'var(--primary)' }}>{row.orderNumber}</strong></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.customerName}</td>
                    <td style={{ fontWeight: 600 }}>{row.materialName}</td>
                    <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{row.materialCode}</code></td>
                    <td><strong>{row.requiredQty}</strong> <span style={{ fontSize: 11, color: 'var(--text-hint)' }}>{row.unit}</span></td>
                    <td style={{ color: row.availableStock != null ? 'var(--success)' : 'var(--text-hint)', fontWeight: 600 }}>
                      {row.availableStock ?? '—'}
                    </td>
                    <td style={{ color: row.shortfall > 0 ? 'var(--danger)' : row.shortfall === 0 ? 'var(--success)' : 'var(--text-hint)', fontWeight: 700 }}>
                      {row.shortfall ?? '—'}
                    </td>
                    <td>
                      <span className={`badge badge-${row.stockStatus?.toLowerCase()}`}>
                        {row.stockStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.plannedQty ?? <span style={{ color: 'var(--text-hint)' }}>—</span>}</td>
                    <td><span className={pipeColor(row.planStatus)}>{row.planStatus?.replace(/_/g, ' ') || '—'}</span></td>
                    <td><span className={pipeColor(row.prStatus)}>{row.prStatus?.replace(/_/g, ' ') || '—'}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 140 }}>{row.financeRemarks || <span style={{ color: 'var(--text-hint)' }}>—</span>}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.requestedBy}</td>
                  </tr>
                ))}
                {(!pipelineReport.pipeline?.length) && (
                  <tr className="empty-row"><td colSpan={13}>No data yet — add BOM entries to see the pipeline</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MATERIAL ── */}
      {activeTab === 'material' && materialReport && (
        <div className="card" style={{ animation: 'fadeIn .3s ease both' }}>
          <div className="stat-row">
            <StatTile label="Total Materials Requested" value={materialReport.totalMaterialRequested} cls="blue"   delay={.05} />
            <StatTile label="Pending"                   value={materialReport.pendingRequests}         cls="orange" delay={.10} />
          </div>
          <h4 className="card-title" style={{ marginBottom: 14 }}><span className="card-title-icon">📋</span> Material Request Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>{['Material Code','Material Name','Order','Required Qty','Unit','Deadline','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {materialReport.bomItems?.map((b,i) => (
                  <tr key={b.id} style={{ animationDelay: `${i*.04}s` }}>
                    <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{b.materialCode}</code></td>
                    <td style={{ fontWeight: 600 }}>{b.materialName}</td>
                    <td>{b.order?.orderNumber}</td>
                    <td><strong>{b.requiredQty}</strong></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.unit}</td>
                    <td style={{ fontSize: 12 }}>{b.deadline}</td>
                    <td><Badge s={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PLANS ── */}
      {activeTab === 'plans' && planReport && (
        <div className="card" style={{ animation: 'fadeIn .3s ease both' }}>
          <div className="stat-row">
            <StatTile label="Total Plans" value={planReport.totalPlanned} cls="blue"   delay={.05} />
            <StatTile label="Pending"     value={planReport.pendingPlans} cls="orange" delay={.10} />
          </div>
          <h4 className="card-title" style={{ marginBottom: 14 }}><span className="card-title-icon">📑</span> Purchase Plan Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>{['Material','Order','Planned Qty','Supplier','Status','Created At'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {planReport.plans?.map((p,i) => (
                  <tr key={p.id} style={{ animationDelay: `${i*.04}s` }}>
                    <td style={{ fontWeight: 600 }}>{p.bomItem?.materialName}</td>
                    <td>{p.bomItem?.order?.orderNumber}</td>
                    <td><strong>{p.plannedQty}</strong></td>
                    <td>{p.supplier}</td>
                    <td><Badge s={p.status} /></td>
                    <td style={{ fontSize: 12 }}>{p.createdAt?.substring(0,16)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── FINANCE ── */}
      {activeTab === 'finance' && financeReport && (
        <div className="card" style={{ animation: 'fadeIn .3s ease both' }}>
          <div className="stat-row">
            <StatTile label="Total"    value={financeReport.totalRequests} cls="blue"   delay={.05} />
            <StatTile label="Approved" value={financeReport.approved}      cls="green"  delay={.10} />
            <StatTile label="Rejected" value={financeReport.rejected}      cls="red"    delay={.15} />
            <StatTile label="Pending"  value={financeReport.pending}       cls="orange" delay={.20} />
          </div>
          <h4 className="card-title" style={{ marginBottom: 14 }}><span className="card-title-icon">💰</span> Finance Approval Details</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>{['PR Number','Material','Order','Status','Reviewed By','Remarks'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {financeReport.requests?.map((r,i) => (
                  <tr key={r.id}
                    className={r.status==='APPROVED'?'row-green':r.status==='REJECTED'?'row-red':''}
                    style={{ animationDelay: `${i*.04}s` }}>
                    <td><strong>{r.requestNumber}</strong></td>
                    <td style={{ fontWeight: 600 }}>{r.purchasePlan?.bomItem?.materialName}</td>
                    <td>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                    <td><Badge s={r.status} /></td>
                    <td>{r.reviewedBy?.fullName || r.reviewedBy?.email || '—'}</td>
                    <td style={{ fontSize: 12 }}>{r.financeRemarks || '—'}</td>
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
