import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function BomMRP() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [bomItems, setBomItems] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [form, setForm] = useState({ orderId: '', materialCode: '', materialName: '', requiredQty: '', unit: '', deadline: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [msg, setMsg] = useState('');

  const isProduction = user?.department === 'PRODUCTION';

  useEffect(() => {
    api.get('/stock').then(r => setStockItems(r.data)).catch(() => {});
    api.get('/bom/orders').then(r => setOrders(r.data));
    api.get('/bom').then(r => setBomItems(r.data));
  }, []);

  const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));
  const selectedOrder = orders.find(o => String(o.id) === String(form.orderId));

  const handleOrderChange = (e) => {
    const orderId = e.target.value;
    const order = orders.find(o => String(o.id) === orderId);
    setForm(prev => ({
      ...prev,
      orderId,
      deadline: prev.deadline || (order?.deliveryDate ?? ''),
    }));
  };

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

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      materialCode: item.materialCode,
      materialName: item.materialName,
      requiredQty: item.requiredQty,
      unit: item.unit,
      deadline: item.deadline,
    });
    setMsg('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleUpdate = async (item) => {
    try {
      await api.put(`/bom/${item.id}`, {
        orderId: item.order.id,
        materialCode: editForm.materialCode,
        materialName: editForm.materialName,
        requiredQty: Number(editForm.requiredQty),
        unit: editForm.unit,
        deadline: editForm.deadline,
      });
      setMsg('BOM item updated successfully');
      const r = await api.get('/bom');
      setBomItems(r.data);
      setEditingId(null);
      setEditForm({});
    } catch { setMsg('Error updating BOM item'); }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>BOM / MRP Module</h2>

      {isProduction && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Add Material Requirement</h3>
          {msg && <p style={styles.msg}>{msg}</p>}

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Row 1: Order selector spanning full width */}
            <div style={styles.fullRow}>
              <label style={styles.label}>Select Order *</label>
              <select style={styles.input} value={form.orderId} onChange={handleOrderChange} required>
                <option value="">-- Select an Order --</option>
                {orders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.orderNumber} — {o.customerName} ({o.productDescription ?? 'N/A'})
                  </option>
                ))}
              </select>
            </div>

            {/* Order Details panel — shown only after order is selected */}
            {selectedOrder && (
              <div style={styles.orderPanel}>
                <p style={styles.panelTitle}>Order Details</p>
                <div style={styles.panelGrid}>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Order No.</span>
                    <span style={styles.panelValue}>{selectedOrder.orderNumber}</span>
                  </div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Customer</span>
                    <span style={styles.panelValue}>{selectedOrder.customerName}</span>
                  </div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Product</span>
                    <span style={styles.panelValue}>{selectedOrder.productDescription ?? '—'}</span>
                  </div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Order Qty</span>
                    <span style={{ ...styles.panelValue, ...styles.qtyHighlight }}>{selectedOrder.orderQty ?? '—'}</span>
                  </div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Order Date</span>
                    <span style={styles.panelValue}>{selectedOrder.orderDate ?? '—'}</span>
                  </div>
                  <div style={styles.panelItem}>
                    <span style={styles.panelLabel}>Delivery Date</span>
                    <span style={{ ...styles.panelValue, color: '#b71c1c' }}>{selectedOrder.deliveryDate ?? '—'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* BOM fields — 2 columns */}
            <div style={styles.twoCol}>
              <div>
                <label style={styles.label}>Material Code *</label>
                <input style={styles.input} placeholder="e.g. MT-001" value={form.materialCode}
                  onChange={e => setForm({ ...form, materialCode: e.target.value })} required />
              </div>
              <div>
                <label style={styles.label}>Material Name *</label>
                <input style={styles.input} placeholder="e.g. Steel Rods" value={form.materialName}
                  onChange={e => setForm({ ...form, materialName: e.target.value })} required />
              </div>
              <div>
                <label style={styles.label}>Required Qty *</label>
                <input style={styles.input} type="number" min="0" step="any"
                  placeholder="Total qty needed" value={form.requiredQty}
                  onChange={e => setForm({ ...form, requiredQty: e.target.value })} required />
              </div>
              <div>
                <label style={styles.label}>Unit *</label>
                <input style={styles.input} placeholder="kg / pcs / ltr / m" value={form.unit}
                  onChange={e => setForm({ ...form, unit: e.target.value })} required />
              </div>
              <div style={styles.fullColSpan}>
                <label style={styles.label}>Material Deadline *</label>
                <input style={{ ...styles.input, maxWidth: 220 }} type="date" value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })} required />
                {selectedOrder?.deliveryDate && (
                  <span style={styles.hint}>Order delivery: {selectedOrder.deliveryDate}</span>
                )}
              </div>
            </div>

            <button type="submit" style={styles.btn}>Add BOM Item</button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>BOM / MRP List</h3>
        {msg && !isProduction && <p style={styles.msg}>{msg}</p>}
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Order No.', 'Customer', 'Product', 'Order Qty', 'Material Code', 'Material Name',
                  'Req Qty', 'Unit', 'Deadline', 'Avail Stock', 'Shortfall', 'Status',
                  ...(isProduction ? ['Action'] : [])].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bomItems.map(item => (
                editingId === item.id ? (
                  <tr key={item.id} style={styles.editRow}>
                    <td style={styles.td}>{item.order?.orderNumber}</td>
                    <td style={styles.td}>{item.order?.customerName}</td>
                    <td style={styles.td}>{item.order?.productDescription ?? '—'}</td>
                    <td style={styles.td}><strong>{item.order?.orderQty ?? '—'}</strong></td>
                    <td style={styles.td}><input style={styles.cellInput} value={editForm.materialCode} onChange={e => setEditForm({ ...editForm, materialCode: e.target.value })} /></td>
                    <td style={styles.td}><input style={styles.cellInput} value={editForm.materialName} onChange={e => setEditForm({ ...editForm, materialName: e.target.value })} /></td>
                    <td style={styles.td}><input style={{ ...styles.cellInput, width: 70 }} type="number" value={editForm.requiredQty} onChange={e => setEditForm({ ...editForm, requiredQty: e.target.value })} /></td>
                    <td style={styles.td}><input style={{ ...styles.cellInput, width: 60 }} value={editForm.unit} onChange={e => setEditForm({ ...editForm, unit: e.target.value })} /></td>
                    <td style={styles.td}><input style={styles.cellInput} type="date" value={editForm.deadline} onChange={e => setEditForm({ ...editForm, deadline: e.target.value })} /></td>
                    <td style={styles.td}>{stockByBomId[item.id]?.availableStock ?? '—'}</td>
                    <td style={styles.td}>{stockByBomId[item.id]?.shortfall ?? '—'}</td>
                    <td style={styles.td}><span style={badge(item.status)}>{item.status}</span></td>
                    <td style={styles.td}>
                      <button style={styles.saveBtn} onClick={() => handleUpdate(item)}>Save</button>
                      <button style={styles.cancelBtn} onClick={cancelEdit}>Cancel</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id} style={styles.tr}>
                    <td style={styles.td}>{item.order?.orderNumber}</td>
                    <td style={styles.td}>{item.order?.customerName}</td>
                    <td style={styles.td}>{item.order?.productDescription ?? '—'}</td>
                    <td style={styles.td}><strong>{item.order?.orderQty ?? '—'}</strong></td>
                    <td style={styles.td}>{item.materialCode}</td>
                    <td style={styles.td}>{item.materialName}</td>
                    <td style={styles.td}>{item.requiredQty}</td>
                    <td style={styles.td}>{item.unit}</td>
                    <td style={styles.td}>{item.deadline}</td>
                    <td style={styles.td}>{stockByBomId[item.id]?.availableStock ?? '—'}</td>
                    <td style={styles.td}>{stockByBomId[item.id]?.shortfall ?? '—'}</td>
                    <td style={styles.td}><span style={badge(item.status)}>{item.status}</span></td>
                    {isProduction && (
                      <td style={styles.td}>
                        <button style={styles.editBtn} onClick={() => startEdit(item)}>Edit</button>
                      </td>
                    )}
                  </tr>
                )
              ))}
              {bomItems.length === 0 && (
                <tr><td colSpan={isProduction ? 13 : 12} style={{ ...styles.td, textAlign: 'center', color: '#999' }}>No BOM items yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const badge = s => ({
  padding: '2px 8px', borderRadius: 12, fontSize: 12,
  background: s === 'APPROVED' ? '#c8e6c9' : s === 'REJECTED' ? '#ffcdd2' : '#fff9c4',
  color: '#333',
});

const styles = {
  container: { padding: 32 },
  heading: { color: '#1e3a5f', marginBottom: 24 },
  sectionTitle: { marginTop: 0, marginBottom: 16, color: '#1e3a5f' },
  card: { background: '#fff', border: '1px solid #dce3ea', borderRadius: 8, padding: 24, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  fullRow: { display: 'flex', flexDirection: 'column', gap: 4 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  fullColSpan: { gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12 },
  label: { fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 2 },
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14, width: '100%', boxSizing: 'border-box' },
  hint: { fontSize: 12, color: '#888' },
  btn: { padding: 10, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 },
  orderPanel: { background: '#f0f4ff', border: '1px solid #c5cae9', borderRadius: 6, padding: '12px 16px' },
  panelTitle: { margin: '0 0 8px 0', fontSize: 12, fontWeight: 700, color: '#3949ab', textTransform: 'uppercase', letterSpacing: 0.5 },
  panelGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px 16px' },
  panelItem: { display: 'flex', flexDirection: 'column' },
  panelLabel: { fontSize: 11, color: '#777', fontWeight: 600 },
  panelValue: { fontSize: 13, color: '#222' },
  qtyHighlight: { fontWeight: 700, fontSize: 15, color: '#1e3a5f' },
  cellInput: { padding: '4px 6px', border: '1px solid #aac', borderRadius: 4, fontSize: 13, width: '100%', boxSizing: 'border-box' },
  editBtn: { padding: '3px 12px', background: '#1565c0', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
  saveBtn: { padding: '3px 12px', background: '#2e7d32', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, marginRight: 4 },
  cancelBtn: { padding: '3px 12px', background: '#c62828', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
  msg: { color: 'green', marginBottom: 8 },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  th: { background: '#f5f7fa', padding: '8px 12px', textAlign: 'left', fontSize: 13, borderBottom: '1px solid #e0e0e0', whiteSpace: 'nowrap' },
  td: { padding: '8px 12px', fontSize: 13, borderBottom: '1px solid #f0f0f0' },
  tr: { cursor: 'default' },
  editRow: { background: '#f0f7ff' },
};
