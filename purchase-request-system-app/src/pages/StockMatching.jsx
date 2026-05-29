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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock', { ...form, bomItemId: Number(form.bomItemId), availableStock: Number(form.availableStock) });
      setMsg('Stock updated successfully');
      const r = await api.get('/stock');
      setStockItems(r.data);
    } catch { setMsg('Error updating stock'); }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Warehouse Stock Matching</h2>

      <div style={styles.card}>
        <h3>Update Available Stock</h3>
        {msg && <p style={styles.msg}>{msg}</p>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <select style={styles.input} value={form.bomItemId} onChange={e => setForm({ ...form, bomItemId: e.target.value })} required>
            <option value="">Select BOM Item</option>
            {bomItems.map(b => <option key={b.id} value={b.id}>{b.materialName} ({b.materialCode}) — Req: {b.requiredQty} {b.unit}</option>)}
          </select>
          <input style={styles.input} type="number" placeholder="Available Stock" value={form.availableStock} onChange={e => setForm({ ...form, availableStock: e.target.value })} required />
          <input style={styles.input} placeholder="Remarks" value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
          <button type="submit" style={styles.btn}>Update Stock</button>
        </form>
      </div>

      <div style={styles.card}>
        <h3>Stock Status</h3>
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
                <td style={{ ...styles.td, color: s.shortfall > 0 ? 'red' : 'green', fontWeight: 600 }}>{s.shortfall}</td>
                <td style={styles.td}>{s.remarks}</td>
                <td style={styles.td}>{s.updatedAt?.substring(0, 16)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14 },
  btn: { gridColumn: '1 / -1', padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  msg: { color: 'green', marginBottom: 8 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
};
