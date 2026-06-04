import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export default function StockMatching() {
  const [bomItems, setBomItems] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [form, setForm] = useState({ bomItemId: '', availableStock: '', remarks: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/stock').then(r => setStockItems(r.data));
  }, []);

  const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock', {
        ...form,
        bomItemId: Number(form.bomItemId),
        availableStock: Number(form.availableStock),
      });
      setMsg('Stock updated successfully');
      const r = await api.get('/stock');
      setStockItems(r.data);
      setForm({ bomItemId: '', availableStock: '', remarks: '' });
    } catch { setMsg('Error updating stock'); }
  };

  const selectRow = (bom) => {
    const existing = stockByBomId[bom.id];
    setForm({
      bomItemId: String(bom.id),
      availableStock: existing?.availableStock ?? '',
      remarks: existing?.remarks ?? '',
    });
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedBom = bomItems.find(b => String(b.id) === String(form.bomItemId));
  const existingStock = selectedBom ? stockByBomId[selectedBom.id] : null;

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Warehouse — Stock Matching</h2>

      {/* ── Update Stock Form ── */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Update Available Stock</h3>
        {msg && <p style={styles.msg}>{msg}</p>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fullRow}>
            <label style={styles.label}>Select BOM Item *</label>
            <select style={styles.input} value={form.bomItemId}
              onChange={e => {
                const id = e.target.value;
                const bom = bomItems.find(b => String(b.id) === id);
                const existing = bom ? stockByBomId[bom.id] : null;
                setForm({ bomItemId: id, availableStock: existing?.availableStock ?? '', remarks: existing?.remarks ?? '' });
              }} required>
              <option value="">-- Select a BOM Item --</option>
              {bomItems.map(b => (
                <option key={b.id} value={b.id}>
                  {b.materialName} ({b.materialCode}) — Order: {b.order?.orderNumber} — Req: {b.requiredQty} {b.unit}
                </option>
              ))}
            </select>
          </div>

          {/* Context panel for selected BOM item */}
          {selectedBom && (
            <div style={styles.contextPanel}>
              <p style={styles.panelTitle}>Requirement Details</p>
              <div style={styles.panelGrid}>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Order No.</span><span style={styles.panelValue}>{selectedBom.order?.orderNumber}</span></div>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Customer</span><span style={styles.panelValue}>{selectedBom.order?.customerName}</span></div>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Product</span><span style={styles.panelValue}>{selectedBom.order?.productDescription ?? '—'}</span></div>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Order Qty</span><span style={{ ...styles.panelValue, fontWeight: 700 }}>{selectedBom.order?.orderQty ?? '—'}</span></div>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Required Material Qty</span><span style={{ ...styles.panelValue, fontWeight: 700, color: '#b71c1c' }}>{selectedBom.requiredQty} {selectedBom.unit}</span></div>
                <div style={styles.panelItem}><span style={styles.panelLabel}>Deadline</span><span style={{ ...styles.panelValue, color: '#b71c1c' }}>{selectedBom.deadline ?? '—'}</span></div>
                {existingStock && (
                  <div style={styles.panelItem}><span style={styles.panelLabel}>Current Stock Entry</span><span style={styles.panelValue}>{existingStock.availableStock} {selectedBom.unit} (shortfall: {existingStock.shortfall})</span></div>
                )}
              </div>
            </div>
          )}

          <div style={styles.twoCol}>
            <div>
              <label style={styles.label}>Available Stock *</label>
              <input style={styles.input} type="number" min="0" step="any"
                placeholder="Qty in stock" value={form.availableStock}
                onChange={e => setForm({ ...form, availableStock: e.target.value })} required />
            </div>
            <div>
              <label style={styles.label}>Remarks</label>
              <input style={styles.input} placeholder="e.g. Partial, In transit"
                value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>

          <button type="submit" style={styles.btn}>Update Stock</button>
        </form>
      </div>

      {/* ── Requirements from Production ── */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>All Production Requirements</h3>
        <p style={styles.hint}>Click a row to fill the form above and update stock for that item.</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Order No.', 'Customer', 'Product', 'Order Qty', 'Material Code', 'Material Name',
                  'Req Qty', 'Unit', 'Deadline', 'Avail Stock', 'Shortfall', 'Match Status'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bomItems.map(bom => {
                const stock = stockByBomId[bom.id];
                const shortfall = stock?.shortfall;
                const matched = stock && shortfall === 0;
                const partial = stock && shortfall > 0;
                return (
                  <tr key={bom.id}
                    style={{ ...styles.tr, background: matched ? '#f1f8e9' : partial ? '#fff8e1' : '#fff3f3' }}
                    onClick={() => selectRow(bom)}>
                    <td style={styles.td}>{bom.order?.orderNumber}</td>
                    <td style={styles.td}>{bom.order?.customerName}</td>
                    <td style={styles.td}>{bom.order?.productDescription ?? '—'}</td>
                    <td style={styles.td}><strong>{bom.order?.orderQty ?? '—'}</strong></td>
                    <td style={styles.td}>{bom.materialCode}</td>
                    <td style={styles.td}>{bom.materialName}</td>
                    <td style={styles.td}>{bom.requiredQty}</td>
                    <td style={styles.td}>{bom.unit}</td>
                    <td style={styles.td}>{bom.deadline}</td>
                    <td style={styles.td}>{stock?.availableStock ?? '—'}</td>
                    <td style={{ ...styles.td, color: partial ? '#b71c1c' : matched ? '#2e7d32' : '#888', fontWeight: 600 }}>
                      {stock ? shortfall : '—'}
                    </td>
                    <td style={styles.td}>
                      <span style={matchBadge(matched, partial)}>
                        {matched ? 'Fully Matched' : partial ? 'Shortfall' : 'Not Entered'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {bomItems.length === 0 && (
                <tr><td colSpan={12} style={{ ...styles.td, textAlign: 'center', color: '#999' }}>No production requirements yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Stock Status log ── */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Stock Status Log</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>{['Material', 'Required Qty', 'Available Stock', 'Shortfall', 'Remarks', 'Updated At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {stockItems.map(s => (
                <tr key={s.id}>
                  <td style={styles.td}>{s.bomItem?.materialName}</td>
                  <td style={styles.td}>{s.bomItem?.requiredQty}</td>
                  <td style={styles.td}>{s.availableStock}</td>
                  <td style={{ ...styles.td, color: s.shortfall > 0 ? '#b71c1c' : '#2e7d32', fontWeight: 600 }}>{s.shortfall}</td>
                  <td style={styles.td}>{s.remarks}</td>
                  <td style={styles.td}>{s.updatedAt?.substring(0, 16)}</td>
                </tr>
              ))}
              {stockItems.length === 0 && (
                <tr><td colSpan={6} style={{ ...styles.td, textAlign: 'center', color: '#999' }}>No stock entries yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const matchBadge = (matched, partial) => ({
  padding: '2px 8px', borderRadius: 12, fontSize: 12,
  background: matched ? '#c8e6c9' : partial ? '#fff9c4' : '#ffcdd2',
  color: '#333',
});

const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  sectionTitle: { marginTop: 0, marginBottom: 12, color: '#1e3a5f' },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  fullRow: { display: 'flex', flexDirection: 'column', gap: 4 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  label: { fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 2 },
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14, width: '100%', boxSizing: 'border-box' },
  btn: { padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 },
  hint: { fontSize: 12, color: '#888', marginBottom: 12, marginTop: 0 },
  contextPanel: { background: '#f0f4ff', border: '1px solid #c5cae9', borderRadius: 6, padding: '12px 16px' },
  panelTitle: { margin: '0 0 8px 0', fontSize: 12, fontWeight: 700, color: '#3949ab', textTransform: 'uppercase', letterSpacing: 0.5 },
  panelGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px 16px' },
  panelItem: { display: 'flex', flexDirection: 'column' },
  panelLabel: { fontSize: 11, color: '#777', fontWeight: 600 },
  panelValue: { fontSize: 13, color: '#222' },
  msg: { color: 'green', marginBottom: 4 },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0', whiteSpace: 'nowrap' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
  tr: { cursor: 'pointer' },
};
