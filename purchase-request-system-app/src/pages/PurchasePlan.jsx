import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function PurchasePlan() {
  const { user } = useAuth();
  const [bomItems, setBomItems] = useState([]);
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ bomItemId: '', plannedQty: '', supplier: '', remarks: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/purchase-plan').then(r => setPlans(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchase-plan', { ...form, bomItemId: Number(form.bomItemId), plannedQty: Number(form.plannedQty) });
      setMsg('Purchase plan created');
      const r = await api.get('/purchase-plan');
      setPlans(r.data);
    } catch { setMsg('Error creating plan'); }
  };

  const isWarehouse = user?.department === 'WAREHOUSE';

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Purchase Plan Module</h2>

      {isWarehouse && (
        <div style={styles.card}>
          <h3>Create Purchase Plan</h3>
          {msg && <p style={styles.msg}>{msg}</p>}
          <form onSubmit={handleSubmit} style={styles.form}>
            <select style={styles.input} value={form.bomItemId} onChange={e => setForm({ ...form, bomItemId: e.target.value })} required>
              <option value="">Select BOM Item</option>
              {bomItems.map(b => <option key={b.id} value={b.id}>{b.materialName} ({b.order?.orderNumber})</option>)}
            </select>
            <input style={styles.input} type="number" placeholder="Planned Qty" value={form.plannedQty} onChange={e => setForm({ ...form, plannedQty: e.target.value })} required />
            <input style={styles.input} placeholder="Supplier" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} />
            <input style={styles.input} placeholder="Remarks" value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
            <button type="submit" style={styles.btn}>Create Plan</button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h3>Purchase Plans</h3>
        <table style={styles.table}>
          <thead>
            <tr>{['Order', 'Material', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {plans.map(p => (
              <tr key={p.id}>
                <td style={styles.td}>{p.bomItem?.order?.orderNumber}</td>
                <td style={styles.td}>{p.bomItem?.materialName}</td>
                <td style={styles.td}>{p.plannedQty}</td>
                <td style={styles.td}>{p.supplier}</td>
                <td style={styles.td}><span style={badge(p.status)}>{p.status}</span></td>
                <td style={styles.td}>{p.createdAt?.substring(0, 16)}</td>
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
};
