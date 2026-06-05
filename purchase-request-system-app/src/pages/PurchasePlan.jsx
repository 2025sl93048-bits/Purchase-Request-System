import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const Badge = ({ s }) => <span className={`badge badge-${(s || 'pending').toLowerCase()}`}>{s}</span>;

export default function PurchasePlan() {
  const { user } = useAuth();
  const [bomItems,   setBomItems]   = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [plans,      setPlans]      = useState([]);
  const [form,       setForm]       = useState({ bomItemId: '', plannedQty: '', supplier: '', remarks: '' });
  const [msg,        setMsg]        = useState('');
  const [msgType,    setMsgType]    = useState('success');

  const isWarehouse = user?.department === 'WAREHOUSE';

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/stock').then(r => setStockItems(r.data)).catch(() => {});
    api.get('/purchase-plan').then(r => setPlans(r.data));
  }, []);

  const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));
  const selectedBom  = bomItems.find(b => String(b.id) === String(form.bomItemId));
  const selectedStock = selectedBom ? stockByBomId[selectedBom.id] : null;

  const handleBomSelect = (e) => {
    const id    = e.target.value;
    const bom   = bomItems.find(b => String(b.id) === id);
    const stock = bom ? stockByBomId[bom.id] : null;
    setForm(prev => ({ ...prev, bomItemId: id, plannedQty: stock?.shortfall > 0 ? String(stock.shortfall) : '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchase-plan', { ...form, bomItemId: Number(form.bomItemId), plannedQty: Number(form.plannedQty) });
      setMsg('Purchase plan created successfully'); setMsgType('success');
      const r = await api.get('/purchase-plan'); setPlans(r.data);
      setForm({ bomItemId: '', plannedQty: '', supplier: '', remarks: '' });
    } catch { setMsg('Error creating plan'); setMsgType('error'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📑 Purchase Plan Module</h2>
        <p className="page-subtitle">Create procurement plans for materials with shortfall</p>
      </div>

      {isWarehouse && (
        <div className="card">
          <h3 className="card-title"><span className="card-title-icon">➕</span> Create Purchase Plan</h3>
          {msg && <div className={`msg-${msgType}`}>{msg}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label className="field-label">Select BOM Item *</label>
              <select className="field-select" value={form.bomItemId} onChange={handleBomSelect} required>
                <option value="">— Select a BOM Item —</option>
                {bomItems.map(b => {
                  const s = stockByBomId[b.id];
                  return (
                    <option key={b.id} value={b.id}>
                      {b.materialName} ({b.materialCode}) — Order: {b.order?.orderNumber}
                      {s?.shortfall > 0 ? ` — Shortfall: ${s.shortfall} ${b.unit}` : s?.shortfall === 0 ? ' — Fully Stocked' : ' — Stock not entered'}
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedBom && (
              <div className="card-info">
                <div className="card-info-title">📦 Material & Stock Details</div>
                <div className="info-grid">
                  <div className="info-item"><span className="info-label">Order No.</span><span className="info-value">{selectedBom.order?.orderNumber}</span></div>
                  <div className="info-item"><span className="info-label">Customer</span><span className="info-value">{selectedBom.order?.customerName}</span></div>
                  <div className="info-item"><span className="info-label">Product</span><span className="info-value">{selectedBom.order?.productDescription ?? '—'}</span></div>
                  <div className="info-item"><span className="info-label">Required Qty</span><span className="info-value bold">{selectedBom.requiredQty} {selectedBom.unit}</span></div>
                  <div className="info-item"><span className="info-label">Available Stock</span><span className="info-value green">{selectedStock?.availableStock ?? '—'} {selectedBom.unit}</span></div>
                  <div className="info-item">
                    <span className="info-label">Shortfall (to procure)</span>
                    <span className={`info-value bold ${selectedStock?.shortfall > 0 ? 'red' : selectedStock?.shortfall === 0 ? 'green' : ''}`}>
                      {selectedStock ? `${selectedStock.shortfall} ${selectedBom.unit}` : '—'}
                    </span>
                  </div>
                  <div className="info-item"><span className="info-label">Deadline</span><span className="info-value red">{selectedBom.deadline ?? '—'}</span></div>
                </div>
                {!selectedStock && <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--warning)' }}>⚠ Stock not yet entered for this item.</p>}
              </div>
            )}

            <div className="form-grid">
              <div className="field">
                <label className="field-label">Planned Qty to Purchase *</label>
                <input className="field-input" type="number" min="0" step="any" placeholder="Qty to procure"
                  value={form.plannedQty} onChange={e => setForm({ ...form, plannedQty: e.target.value })} required />
                {selectedStock?.shortfall > 0 && (
                  <span className="field-hint">Auto-filled from shortfall ({selectedStock.shortfall} {selectedBom?.unit})</span>
                )}
              </div>
              <div className="field">
                <label className="field-label">Supplier</label>
                <input className="field-input" placeholder="Supplier name"
                  value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} />
              </div>
              <div className="field form-full">
                <label className="field-label">Remarks</label>
                <input className="field-input" placeholder="Optional notes"
                  value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
              </div>
            </div>

            <div><button type="submit" className="btn btn-primary">Create Purchase Plan</button></div>
          </form>
        </div>
      )}

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">📑</span> Purchase Plans</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['Order', 'Material', 'Req Qty', 'Avail Stock', 'Shortfall', 'Planned Qty', 'Supplier', 'Status', 'Created At'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {plans.map(p => {
                const stock = stockByBomId[p.bomItem?.id];
                return (
                  <tr key={p.id}>
                    <td>{p.bomItem?.order?.orderNumber}</td>
                    <td>{p.bomItem?.materialName}</td>
                    <td>{p.bomItem?.requiredQty}</td>
                    <td>{stock?.availableStock ?? '—'}</td>
                    <td style={{ color: stock?.shortfall > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{stock?.shortfall ?? '—'}</td>
                    <td>{p.plannedQty}</td>
                    <td>{p.supplier}</td>
                    <td><Badge s={p.status} /></td>
                    <td>{p.createdAt?.substring(0, 16)}</td>
                  </tr>
                );
              })}
              {plans.length === 0 && <tr className="empty-row"><td colSpan={9}>No purchase plans yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
