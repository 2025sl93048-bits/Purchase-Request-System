import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function Reports() {
  const [materialReport, setMaterialReport] = useState(null);
  const [planReport, setPlanReport] = useState(null);
  const [financeReport, setFinanceReport] = useState(null);
  const [activeTab, setActiveTab] = useState('material');

  useEffect(() => {
    api.get('/reports/material-requests').then(r => setMaterialReport(r.data));
    api.get('/reports/purchase-plans').then(r => setPlanReport(r.data));
    api.get('/reports/finance-approvals').then(r => setFinanceReport(r.data));
  }, []);

  const tabs = [
    { key: 'material', label: 'Material Requests' },
    { key: 'plans', label: 'Purchase Plans' },
    { key: 'finance', label: 'Finance Approvals' },
  ];

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Reports Module</h2>

      <div style={styles.tabs}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            style={{ ...styles.tab, ...(activeTab === t.key ? styles.activeTab : {}) }}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'material' && materialReport && (
        <div style={styles.card}>
          <div style={styles.statsRow}>
            <Stat label="Total Materials Requested" value={materialReport.totalMaterialRequested} />
            <Stat label="Pending" value={materialReport.pendingRequests} />
          </div>
          <h4>Material Request Details</h4>
          <table style={styles.table}>
            <thead>
              <tr>{['Material Code', 'Material Name', 'Order', 'Required Qty', 'Unit', 'Deadline', 'Status'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {materialReport.bomItems?.map(b => (
                <tr key={b.id}>
                  <td style={styles.td}>{b.materialCode}</td>
                  <td style={styles.td}>{b.materialName}</td>
                  <td style={styles.td}>{b.order?.orderNumber}</td>
                  <td style={styles.td}>{b.requiredQty}</td>
                  <td style={styles.td}>{b.unit}</td>
                  <td style={styles.td}>{b.deadline}</td>
                  <td style={styles.td}><span style={badge(b.status)}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'plans' && planReport && (
        <div style={styles.card}>
          <div style={styles.statsRow}>
            <Stat label="Total Plans" value={planReport.totalPlanned} />
            <Stat label="Pending" value={planReport.pendingPlans} />
          </div>
          <h4>Purchase Plan Details</h4>
          <table style={styles.table}>
            <thead>
              <tr>{['Material', 'Order', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {planReport.plans?.map(p => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.bomItem?.materialName}</td>
                  <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}>{p.plannedQty}</td>
                  <td style={styles.td}>{p.supplier}</td>
                  <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                  <td style={styles.td}>{p.createdAt?.substring(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'finance' && financeReport && (
        <div style={styles.card}>
          <div style={styles.statsRow}>
            <Stat label="Total Requests" value={financeReport.totalRequests} />
            <Stat label="Approved" value={financeReport.approved} color="#388e3c" />
            <Stat label="Rejected" value={financeReport.rejected} color="#d32f2f" />
            <Stat label="Pending" value={financeReport.pending} color="#f57c00" />
          </div>
          <h4>Request Details</h4>
          <table style={styles.table}>
            <thead>
              <tr>{['PR Number', 'Material', 'Order', 'Status', 'Reviewed By', 'Remarks'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {financeReport.requests?.map(r => (
                <tr key={r.id}>
                  <td style={styles.td}>{r.requestNumber}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.materialName}</td>
                  <td style={styles.td}>{r.purchasePlan?.bomItem?.order?.orderNumber}</td>
                  <td style={styles.td}><span style={badge(r.status)}>{r.status}</span></td>
                  <td style={styles.td}>{r.reviewedBy?.fullName || r.reviewedBy?.email || '-'}</td>
                  <td style={styles.td}>{r.financeRemarks || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color = '#1e3a5f' }) {
  return (
    <div style={{ background: '#f5f7fa', borderRadius: 8, padding: '16px 24px', minWidth: 140, textAlign: 'center' }}>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{label}</div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333' });
const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  tabs: { display: 'flex', gap: 8, marginBottom: 24 },
  tab: { padding: '8px 20px', border: '1px solid #dce3ea', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 14 },
  activeTab: { background: '#1e3a5f', color: '#fff', borderColor: '#1e3a5f' },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24 },
  statsRow: { display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
};
