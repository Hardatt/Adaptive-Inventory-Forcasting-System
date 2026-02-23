import { useState } from 'react';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import useFetch from '../hooks/useFetch';
import { getSales, recordSale } from '../api/sales';
import { getProducts } from '../api/products';

const Sales = () => {
  const { data: salesData, loading, refetch } = useFetch(getSales);
  const { data: productData } = useFetch(getProducts);

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ product_id: '', quantity: 1, sale_date: new Date().toISOString().split('T')[0] });
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const products = productData?.products || [];
  const sales = salesData?.sales || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await recordSale({ ...form, product_id: +form.product_id, quantity: +form.quantity });
      setAlert({ type: 'success', msg: 'Sale recorded & forecast updated.' });
      setModal(false);
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Failed to record sale.' });
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'id', label: '#', width: '60px' },
    { key: 'product', label: 'Product', render: (_, row) => row.product?.name || '—' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'sale_date', label: 'Sale Date' },
    { key: 'created_at', label: 'Recorded', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
  ];

  return (
    <div className="space-y-4">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{salesData?.total || 0} total sales recorded</p>
        <button onClick={() => setModal(true)} className="btn-primary">+ Record Sale</button>
      </div>

      <Table columns={columns} data={sales} loading={loading} emptyMessage="No sales recorded yet." />

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Record Sale">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Product *</label>
            <select
              className="input"
              value={form.product_id}
              onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))}
              required
            >
              <option value="">Select a product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.current_stock})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Quantity *</label>
            <input
              type="number" min="1" className="input"
              value={form.quantity}
              onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">Sale Date *</label>
            <input
              type="date" className="input"
              value={form.sale_date}
              onChange={(e) => setForm((p) => ({ ...p, sale_date: e.target.value }))}
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Recording...' : 'Record Sale'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Sales;
