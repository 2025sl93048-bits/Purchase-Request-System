import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

const matchBadge = (matched, partial) => {
  if (matched) return 'badge badge-approved';
  if (partial) return 'badge badge-shortfall';
  return 'badge badge-not_entered';
};

export default function StockMatching() {
  const [bomItems,   setBomItems]   = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [form,       setForm]       = useState({ bomItemId: '', availableStock: '', remarks: '' });
  const [msg,        setMsg]        = useState('');
  const [msgType,    setMsgType]    = useState('success');

  useEffect(() => {
    api.get('/bom').then(r => setBomItems(r.data));
    api.get('/stock').then(r => setStockItems(r.data));
  }, []);

  const stockByBomId  = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]));
  const selectedBom   = bomItems.find(b => String(b.id) === String(form.bomItemId));
  const existingStock = selectedBom ? stockByBomId[selectedBom.id] : null;

  const selectRow = (bom) => {
    const existing = stockByBomId[bom.id];
    setForm({ bomItemId: String(bom.id), availableStock: existing?.availableStock ?? '', remarks: existing?.remarks ?? '' });
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock', { ...form, bomItemId: Number(form.bomItemId), availableStock: Number(form.availableStock) });
      setMsg('Stock updated successfully'); setMsgType('success');
      const r = await api.get('/stock'); setStockItems(r.data);
      setForm({ bomItemId: '', availableStock: '', remarks: '' });
    } catch { setMsg('Error updating stock'); setMsgType('error'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">📦 Warehouse — Stock Matching</h2>
        <p className="page-subtitle">Match available stock against production requirements and identify shortfalls</p>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">🔄</span> Update Available Stock</h3>
        {msg && <div className={`msg-${msgType}`}>{msg}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label className="field-label">Select BOM Item *</label>
            <select className="field-select" value={form.bomItemId}
              onChange={e => {
                const id  = e.target.value;
                const bom = bomItems.find(b => String(b.id) === id);
                const ex  = bom ? stockByBomId[bom.id] : null;
                setForm({ bomItemId: id, availableStock: ex?.availableStock ?? '', remarks: ex?.remarks ?? '' });
              }} required>
              <option value="">— Select a BOM Item —</option>
              {bomItems.map(b => {
                const s = stockByBomId[b.id];
                return (
                  <option key={b.id} value={b.id}>
                    {b.materialName} ({b.materialCode}) — Order: {b.order?.orderNumber} — Req: {b.requiredQty} {b.unit}
                    {s ? ` — Stock: ${s.availableStock}, Shortfall: ${s.shortfall}` : ' — Not entered'}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedBom && (
            <div className="card-info">
              <div className="card-info-title">📋 Requirement Details</div>
              <div className="info-grid">
                <div className="info-item"><span className="info-label">Order No.</span><span className="info-value">{selectedBom.order?.orderNumber}</span></div>
                <div className="info-item"><span className="info-label">Customer</span><span className="info-value">{selectedBom.order?.customerName}</span></div>
                <div className="info-item"><span className="info-label">Product</span><span className="info-value">{selectedBom.order?.productDescription ?? '—'}</span></div>
                <div className="info-item"><span className="info-label">Required Qty</span><span className="info-value bold red">{selectedBom.requiredQty} {selectedBom.unit}</span></div>
                <div className="info-item"><span className="info-label">Deadline</span><span className="info-value red">{selectedBom.deadline ?? '—'}</span></div>
                {existingStock && (
                  <div className="info-item">
                    <span className="info-label">Current Entry</span>
                    <span className="info-value">{existingStock.availableStock} {selectedBom.unit} (shortfall: <strong>{existingStock.shortfall}</strong>)</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label className="field-label">Available Stock *</label>
              <input className="field-input" type="number" min="0" step="any" placeholder="Qty in stock"
                value={form.availableStock} onChange={e => setForm({ ...form, availableStock: e.target.value })} required />
            </div>
            <div className="field">
              <label className="field-label">Remarks</label>
              <input className="field-input" placeholder="e.g. Partial, In transit"
                value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>

          <div><button type="submit" className="btn btn-primary">Update Stock</button></div>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">🗂</span> All Production Requirements</h3>
        <p style={{ fontSize: 12, color: 'var(--text-hint)', marginBottom: 14 }}>Click a row to fill the form above.</p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['Order No.', 'Customer', 'Product', 'Order Qty', 'Material Code', 'Material Name',
                'Req Qty', 'Unit', 'Deadline', 'Avail Stock', 'Shortfall', 'Match Status'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {bomItems.map(bom => {
                const stock   = stockByBomId[bom.id];
                const matched = stock && stock.shortfall === 0;
                const partial = stock && stock.shortfall > 0;
                return (
                  <tr key={bom.id} className={`clickable-row ${matched ? 'row-green' : partial ? 'row-yellow' : 'row-red'}`}
                    onClick={() => selectRow(bom)}>
                    <td>{bom.order?.orderNumber}</td>
                    <td>{bom.order?.customerName}</td>
                    <td>{bom.order?.productDescription ?? '—'}</td>
                    <td><strong>{bom.order?.orderQty ?? '—'}</strong></td>
                    <td><code style={{ fontSize: 11 }}>{bom.materialCode}</code></td>
                    <td>{bom.materialName}</td>
                    <td>{bom.requiredQty}</td>
                    <td>{bom.unit}</td>
                    <td>{bom.deadline}</td>
                    <td>{stock?.availableStock ?? '—'}</td>
                    <td style={{ color: partial ? 'var(--danger)' : matched ? 'var(--success)' : 'var(--text-hint)', fontWeight: 600 }}>
                      {stock ? stock.shortfall : '—'}
                    </td>
                    <td><span className={matchBadge(matched, partial)}>{matched ? 'Fully Matched' : partial ? 'Shortfall' : 'Not Entered'}</span></td>
                  </tr>
                );
              })}
              {bomItems.length === 0 && <tr className="empty-row"><td colSpan={12}>No production requirements yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><span className="card-title-icon">📒</span> Stock Status Log</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{['Material', 'Required Qty', 'Available Stock', 'Shortfall', 'Remarks', 'Updated At'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {stockItems.map(s => (
                <tr key={s.id}>
                  <td>{s.bomItem?.materialName}</td>
                  <td>{s.bomItem?.requiredQty}</td>
                  <td>{s.availableStock}</td>
                  <td style={{ color: s.shortfall > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{s.shortfall}</td>
                  <td>{s.remarks}</td>
                  <td>{s.updatedAt?.substring(0, 16)}</td>
                </tr>
              ))}
              {stockItems.length === 0 && <tr className="empty-row"><td colSpan={6}>No stock entries yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
