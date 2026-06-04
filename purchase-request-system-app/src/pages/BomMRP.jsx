import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function BomMRP() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [bomItems, setBomItems] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [form, setForm] = useState({ orderId: '', materialCode: '', materialName: '', requiredQty: '', unit: '', deadline: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/stock').then(r => setStockItems(r.data)).catch(() => {});
    api.get('/bom/orders').then(r => setOrders(r.data));
    api.get('/bom').then(r => setBomItems(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bom', { ...form, orderId: Number(form.orderId), requiredQty: Number(form.requiredQty) });
      setMsg('BOM item added successfully');
      const r = await api.get('/bom');
      setBomItems(r.data);
      setForm({ orderId: '', materialCode: '', materialName: '', requiredQty: '', unit: '', deadline: '' });
    } catch { setMsg('Error adding BOM item'); }
  };

  const isProduction = user?.department === 'PRODUCTION';
  const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>BOM / MRP Module</h2>

      {isProduction && (
        <div style={styles.card}>
          <h3>Add Material Requirement</h3>
          {msg && <p style={styles.msg}>{msg}</p>}
          <form onSubmit={handleSubmit} style={styles.form}>
            <select style={styles.input} value={form.orderId} onChange={e => setForm({ ...form, orderId: e.target.value })} required>
              <option value="">Select Order</option>
              {orders.map(o => <option key={o.id} value={o.id}>{o.orderNumber} - {o.customerName}</option>)}
            </select>
            <input style={styles.input} placeholder="Material Code" value={form.materialCode} onChange={e => setForm({ ...form, materialCode: e.target.value })} required />
            <input style={styles.input} placeholder="Material Name" value={form.materialName} onChange={e => setForm({ ...form, materialName: e.target.value })} required />
            <input style={styles.input} type="number" placeholder="Required Qty" value={form.requiredQty} onChange={e => setForm({ ...form, requiredQty: e.target.value })} required />
            <input style={styles.input} placeholder="Unit (kg/pcs/ltr)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} required />
            <input style={styles.input} type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} required />
            <button type="submit" style={styles.btn}>Add BOM Item</button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h3>BOM / MRP List</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['Order', 'Material Code', 'Material Name', 'Req Qty', 'Unit', 'Deadline', 'Avail Stock', 'Shortfall', 'Status'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {bomItems.map(item => (
              <tr key={item.id} style={styles.tr}>
                <td style={styles.td}>{item.order?.orderNumber}</td>
                <td style={styles.td}>{item.materialCode}</td>
                <td style={styles.td}>{item.materialName}</td>
                <td style={styles.td}>{item.requiredQty}</td>
                <td style={styles.td}>{item.unit}</td>
                <td style={styles.td}>{item.deadline}</td>
                <td style={styles.td}>{stockByBomId[item.id]?.availableStock ?? '-'}</td>
                <td style={styles.td}>{stockByBomId[item.id]?.shortfall ?? '-'}</td>
                <td style={styles.td}><span style={badge(item.status)}>{item.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const badge = s => ({ padding: '2px 8px', borderRadius: 12, fontSize: 12, background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4', color: '#333' });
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
  tr: { cursor: 'default' },
};
