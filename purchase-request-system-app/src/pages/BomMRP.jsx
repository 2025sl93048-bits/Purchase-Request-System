import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

export default function BomMRP() {
  const { user } = useAuth();
  const [orders,     setOrders]     = useState([]);
  const [bomItems,   setBomItems]   = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [form,       setForm]       = useState({ orderId: '', materialCode: '', materialName: '', requiredQty: '', unit: '', deadline: '' });
  const [editingId,  setEditingId]  = useState(null);
  const [editForm,   setEditForm]   = useState({});
  const [msg,        setMsg]        = useState('');
  const [msgType,    setMsgType]    = useState('success');

  const isProduction = user?.department === 'PRODUCTION';

  useEffect(() => {
    api.get('/bom/orders').then(r => setOrders(r.data));
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/stock').then(r => setStockItems(r.data)).catch(() => {});
  }, []);

  const stockByBomId   = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));
  const selectedOrder  = orders.find(o => String(o.id) === String(form.orderId));

  const handleOrderChange = (e) => {
    const orderId = e.target.value;
    const order   = orders.find(o => String(o.id) === orderId);
    setForm(prev => ({ ...prev, orderId, deadline: prev.deadline || (order?.deliveryDate ?? '') }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bom', { ...form, orderId: Number(form.orderId), requiredQty: Number(form.requiredQty) });
      setMsg('BOM item added successfully'); setMsgType('success');
      const r = await api.get('/bom'); setBomItems(r.data);
      setForm({ orderId: '', materialCode: '', materialName: '', requiredQty: '', unit: '', deadline: '' });
    } catch { setMsg('Error adding BOM item'); setMsgType('error'); }
  };

  const handleUpdate = async (item) => {
    try {
      await api.put(`/bom/${item.id}`, { orderId: item.order.id, ...editForm, requiredQty: Number(editForm.requiredQty) });
      setMsg('BOM item updated'); setMsgType('success');
      const r = await api.get('/bom'); setBomItems(r.data); setEditingId(null);
    } catch { setMsg('Error updating BOM item'); setMsgType('error'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📋 BOM / MRP Module</h2>
        <p className="page-subtitle">Bill of Materials and Material Requirements Plan</p>
      </div>

      {isProduction && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">➕</span> Add Material Requirement</h3>
          {msg && <div className={`msg-${msgType}`}>{msg}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label className="field-label">Select Order *</label>
              <select className="field-select" value={form.orderId} onChange={handleOrderChange} required>
                <option value="">— Select an Order —</option>
                {orders.map(o => (
                  <option key={o.id} value={o.id}>{o.orderNumber} — {o.customerName} ({o.productDescription ?? 'N/A'})</option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <div className="card-info">
                <div className="card-info-title">📦 Order Details</div>
                <div className="info-grid">
                  <div className="info-item"><span className="info-label">Order No.</span><span className="info-value">{selectedOrder.orderNumber}</span></div>
                  <div className="info-item"><span className="info-label">Customer</span><span className="info-value">{selectedOrder.customerName}</span></div>
                  <div className="info-item"><span className="info-label">Product</span><span className="info-value">{selectedOrder.productDescription ?? '—'}</span></div>
                  <div className="info-item"><span className="info-label">Order Qty</span><span className="info-value bold">{selectedOrder.orderQty ?? '—'}</span></div>
                  <div className="info-item"><span className="info-label">Order Date</span><span className="info-value">{selectedOrder.orderDate ?? '—'}</span></div>
                  <div className="info-item"><span className="info-label">Delivery Date</span><span className="info-value red">{selectedOrder.deliveryDate ?? '—'}</span></div>
                </div>
              </div>
            )}

            <div className="form-grid">
              <div className="field">
                <label className="field-label">Material Code *</label>
                <input className="field-input" placeholder="e.g. MT-001" value={form.materialCode}
                  onChange={e => setForm({ ...form, materialCode: e.target.value })} required />
              </div>
              <div className="field">
                <label className="field-label">Material Name *</label>
                <input className="field-input" placeholder="e.g. Steel Rods" value={form.materialName}
                  onChange={e => setForm({ ...form, materialName: e.target.value })} required />
              </div>
              <div className="field">
                <label className="field-label">Required Qty *</label>
                <input className="field-input" type="number" min="0" step="any" placeholder="Total qty needed"
                  value={form.requiredQty} onChange={e => setForm({ ...form, requiredQty: e.target.value })} required />
              </div>
              <div className="field">
                <label className="field-label">Unit *</label>
                <input className="field-input" placeholder="kg / pcs / ltr / m" value={form.unit}
                  onChange={e => setForm({ ...form, unit: e.target.value })} required />
              </div>
              <div className="field form-full">
                <label className="field-label">Material Deadline *</label>
                <input className="field-input" type="date" style={{ maxWidth: 220 }} value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })} required />
                {selectedOrder?.deliveryDate && (
                  <span className="field-hint">Order delivery: {selectedOrder.deliveryDate}</span>
                )}
              </div>
            </div>

            <div><button type="submit" className="btn btn-primary">Add BOM Item</button></div>
          </form>
        </div>
      )}

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">📋</span> BOM / MRP List</h3>
        {msg && !isProduction && <div className={`msg-${msgType}`}>{msg}</div>}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {['Order No.', 'Customer', 'Product', 'Order Qty', 'Material Code', 'Material Name',
                  'Req Qty', 'Unit', 'Deadline', 'Avail Stock', 'Shortfall', 'Status',
                  ...(isProduction ? ['Action'] : [])].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {bomItems.map(item => {
                const stock = stockByBomId[item.id];
                if (editingId === item.id) return (
                  <tr key={item.id} className="row-blue">
                    <td>{item.order?.orderNumber}</td>
                    <td>{item.order?.customerName}</td>
                    <td>{item.order?.productDescription ?? '—'}</td>
                    <td><strong>{item.order?.orderQty ?? '—'}</strong></td>
                    <td><input className="field-input" style={{ padding: '4px 6px', fontSize: 12 }} value={editForm.materialCode} onChange={e => setEditForm({ ...editForm, materialCode: e.target.value })} /></td>
                    <td><input className="field-input" style={{ padding: '4px 6px', fontSize: 12 }} value={editForm.materialName} onChange={e => setEditForm({ ...editForm, materialName: e.target.value })} /></td>
                    <td><input className="field-input" style={{ padding: '4px 6px', fontSize: 12, width: 70 }} type="number" value={editForm.requiredQty} onChange={e => setEditForm({ ...editForm, requiredQty: e.target.value })} /></td>
                    <td><input className="field-input" style={{ padding: '4px 6px', fontSize: 12, width: 60 }} value={editForm.unit} onChange={e => setEditForm({ ...editForm, unit: e.target.value })} /></td>
                    <td><input className="field-input" style={{ padding: '4px 6px', fontSize: 12 }} type="date" value={editForm.deadline} onChange={e => setEditForm({ ...editForm, deadline: e.target.value })} /></td>
                    <td>{stock?.availableStock ?? '—'}</td>
                    <td>{stock?.shortfall ?? '—'}</td>
                    <td><Badge s={item.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleUpdate(item)}>Save</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                );
                return (
                  <tr key={item.id}>
                    <td>{item.order?.orderNumber}</td>
                    <td>{item.order?.customerName}</td>
                    <td>{item.order?.productDescription ?? '—'}</td>
                    <td><strong>{item.order?.orderQty ?? '—'}</strong></td>
                    <td><code style={{ fontSize: 11 }}>{item.materialCode}</code></td>
                    <td>{item.materialName}</td>
                    <td>{item.requiredQty}</td>
                    <td>{item.unit}</td>
                    <td>{item.deadline}</td>
                    <td>{stock?.availableStock ?? '—'}</td>
                    <td style={{ color: stock?.shortfall > 0 ? 'var(--danger)' : stock?.shortfall === 0 ? 'var(--success)' : 'inherit', fontWeight: 600 }}>
                      {stock ? stock.shortfall : '—'}
                    </td>
                    <td><Badge s={item.status} /></td>
                    {isProduction && (
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setEditingId(item.id); setEditForm({ materialCode: item.materialCode, materialName: item.materialName, requiredQty: item.requiredQty, unit: item.unit, deadline: item.deadline }); }}>
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {bomItems.length === 0 && <tr className="empty-row"><td colSpan={isProduction ? 13 : 12}>No BOM items yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
