import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function PurchasePlan() {
  const { user } = useAuth();
  const [bomItems, setBomItems] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ bomItemId: '', plannedQty: '', supplier: '', remarks: '' });
  const [msg, setMsg] = useState('');

  const isWarehouse = user?.department === 'WAREHOUSE';

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/stock').then(r => setStockItems(r.data)).catch(() => {});
    api.get('/purchase-plan').then(r => setPlans(r.data));
  }, []);

  const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));
  const selectedBom = bomItems.find(b => String(b.id) === String(form.bomItemId));
  const selectedStock = selectedBom ? stockByBomId[selectedBom.id] : null;

  const handleBomSelect = (e) => {
    const id = e.target.value;
    const bom = bomItems.find(b => String(b.id) === id);
    const stock = bom ? stockByBomId[bom.id] : null;
    setForm(prev => ({
      ...prev,
      bomItemId: id,
      plannedQty: stock?.shortfall > 0 ? String(stock.shortfall) : '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchase-plan', { ...form, bomItemId: Number(form.bomItemId), plannedQty: Number(form.plannedQty) });
      setMsg('Purchase plan created successfully');
      const r = await api.get('/purchase-plan');
      setPlans(r.data);
      setForm({ bomItemId: '', plannedQty: '', supplier: '', remarks: '' });
    } catch { setMsg('Error creating plan'); }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Purchase Plan Module</h2>

      {isWarehouse && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Create Purchase Plan</h3>
          {msg && <p style={styles.msg}>{msg}</p>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fullRow}>
              <label style={styles.label}>Select BOM Item *</label>
              <select style={styles.input} value={form.bomItemId} onChange={handleBomSelect} required>
                <option value="">-- Select a BOM Item --</option>
                {bomItems.map(b => {
                  const stock = stockByBomId[b.id];
                  const shortfall = stock?.shortfall;
                  return (
                    <option key={b.id} value={b.id}>
                      {b.materialName} ({b.materialCode}) — Order: {b.order?.orderNumber}
                      {shortfall > 0 ? ` — Shortfall: ${shortfall} ${b.unit}` : shortfall === 0 ? ' — Fully Stocked' : ' — Stock not entered'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Context panel — appears after BOM item is selected */}
            {selectedBom && (
              <div style={styles.contextPanel}>
                <p style={styles.panelTitle}>Material & Stock Details</p>
                <div style={styles.panelGrid}>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Order No.</span><span style={styles.panelValue}>{selectedBom.order?.orderNumber}</span></div>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Customer</span><span style={styles.panelValue}>{selectedBom.order?.customerName}</span></div>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Product</span><span style={styles.panelValue}>{selectedBom.order?.productDescription ?? '—'}</span></div>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Required Qty</span><span style={{ ...styles.panelValue, fontWeight: 700 }}>{selectedBom.requiredQty} {selectedBom.unit}</span></div>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Available Stock</span><span style={{ ...styles.panelValue, color: '#2e7d32', fontWeight: 700 }}>{selectedStock?.availableStock ?? '—'} {selectedBom.unit}</span></div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Shortfall (to procure)</span>
                    <span style={{ ...styles.panelValue, color: selectedStock?.shortfall > 0 ? '#b71c1c' : '#2e7d32', fontWeight: 700, fontSize: 15 }}>
                      {selectedStock ? selectedStock.shortfall : '—'} {selectedBom.unit}
                    </span>
                  </div>
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Deadline</span><span style={{ ...styles.panelValue, color: '#b71c1c' }}>{selectedBom.deadline ?? '—'}</span></div>
                </div>
                {!selectedStock && <p style={styles.warnMsg}>Stock not yet entered by Warehouse for this item.</p>}
              </div>
            )}

            <div style={styles.twoCol}>
              <div>
                <label style={styles.label}>Planned Qty to Purchase *</label>
                <input style={styles.input} type="number" min="0" step="any"
                  placeholder="Qty to procure" value={form.plannedQty}
                  onChange={e => setForm({ ...form, plannedQty: e.target.value })} required />
                {selectedStock?.shortfall > 0 && (
                  <span style={styles.hint}>Auto-filled from shortfall ({selectedStock.shortfall} {selectedBom?.unit})</span>
                )}
              </div>
              <div>
                <label style={styles.label}>Supplier</label>
                <input style={styles.input} placeholder="Supplier name"
                  value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} />
              </div>
              <div style={styles.fullColSpan}>
                <label style={styles.label}>Remarks</label>
                <input style={styles.input} placeholder="Optional notes"
                  value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
              </div>
            </div>

            <button type="submit" style={styles.btn}>Create Purchase Plan</button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Purchase Plans</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>{['Order', 'Material', 'Req Qty', 'Avail Stock', 'Shortfall', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {plans.map(p => {
                const stock = stockByBomId[p.bomItem?.id];
                return (
                  <tr key={p.id}>
                    <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                    <td style={styles.td}>{p.bomItem?.materialName}</td>
                    <td style={styles.td}>{p.bomItem?.requiredQty}</td>
                    <td style={styles.td}>{stock?.availableStock ?? '—'}</td>
                    <td style={{ ...styles.td, color: stock?.shortfall > 0 ? '#b71c1c' : '#2e7d32', fontWeight: 600 }}>{stock?.shortfall ?? '—'}</td>
                    <td style={styles.td}>{p.plannedQty}</td>
                    <td style={styles.td}>{p.supplier}</td>
                    <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                    <td style={styles.td}>{p.createdAt?.substring(0, 16)}</td>
                  </tr>
                );
              })}
              {plans.length === 0 && (
                <tr><td colSpan={9} style={{ ...styles.td, textAlign: 'center', color: '#999' }}>No purchase plans yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333' });

const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  sectionTitle: { marginTop: 0, marginBottom: 12, color: '#1e3a5f' },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  fullRow: { display: 'flex', flexDirection: 'column', gap: 4 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  fullColSpan: { gridColumn: '1 / -1' },
  label: { fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 2 },
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14, width: '100%', boxSizing: 'border-box' },
  btn: { padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 },
  hint: { fontSize: 11, color: '#1565c0', display: 'block', marginTop: 3 },
  warnMsg: { margin: '8px 0 0 0', fontSize: 12, color: '#e65100' },
  contextPanel: { background: '#f0f4ff', border: '1px solid #c5cae9', borderRadius: 6, padding: '12px 16px' },
  panelTitle: { margin: '0 0 8px 0', fontSize: 12, fontWeight: 700, color: '#3949ab', textTransform: 'uppercase', letterSpacing: 0.5 },
  panelGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px 16px' },
  panelItem: { display: 'flex', flexDirection: 'column' },
  panelLabel: { fontSize: 11, color: '#777', fontWeight: 600 },
  panelValue: { fontSize: 13, color: '#222' },
  msg: { color: 'green', marginBottom: 4 },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 800 },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0', whiteSpace: 'nowrap' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
};
