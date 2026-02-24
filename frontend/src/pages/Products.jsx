import { useState, useCallback, useEffect } from 'react';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { useSocket } from '../hooks/useSocket';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products';

const emptyForm = { name: '', category: '', current_stock: 0, reorder_threshold: 10, lead_time_days: 7 };

const Products = () => {
  const { isAdmin } = useAuth();
  const { data, loading, error: fetchError, refetch } = useFetch(getProducts);
  const socket = useSocket();
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (data?.products) setProducts(data.products);
  }, [data]);

  useEffect(() => {
    if (!socket) return;
    const handler = ({ product_id, current_stock, reorder_threshold }) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product_id ? { ...p, current_stock, reorder_threshold } : p
        )
      );
    };
    socket.on('stock_updated', handler);
    return () => socket.off('stock_updated', handler);
  }, [socket]);

  const openCreate = () => { setForm(emptyForm); setSelected(null); setModal('create'); };
  const openEdit = (product) => { setForm(product); setSelected(product); setModal('edit'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (modal === 'create') {
        await createProduct(form);
        setAlert({ type: 'success', msg: 'Product created successfully.' });
      } else {
        await updateProduct(selected.id, form);
        setAlert({ type: 'success', msg: 'Product updated successfully.' });
      }
      closeModal();
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Operation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
      await deleteProduct(id);
      setAlert({ type: 'success', msg: 'Product deleted.' });
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Delete failed.' });
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category', render: (v) => v || <span className="text-gray-400">—</span> },
    { key: 'current_stock', label: 'Stock', render: (v, row) => (
      <span className={v < row.reorder_threshold ? 'text-red-600 font-semibold' : 'text-gray-900'}>
        {v}
      </span>
    )},
    { key: 'reorder_threshold', label: 'Reorder At' },
    { key: 'lead_time_days', label: 'Lead Time', render: (v) => `${v} days` },
    { key: 'status', label: 'Status', render: (_, row) => (
      <Badge
        label={row.current_stock < row.reorder_threshold ? 'Low Stock' : 'OK'}
        variant={row.current_stock < row.reorder_threshold ? 'danger' : 'success'}
      />
    )},
    ...(isAdmin ? [{
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(row)} className="btn btn-secondary btn-sm">Edit</button>
          <button onClick={() => handleDelete(row.id)} className="btn btn-danger btn-sm">Delete</button>
        </div>
      ),
    }] : []),
  ];

  return (
    <div className="space-y-4">
      {fetchError && (
        <Alert type="error" message={`Failed to load products: ${fetchError}`} />
      )}
      {alert && (
        <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{products.length} product{products.length !== 1 ? 's' : ''} found</p>
        {isAdmin && (
          <button onClick={openCreate} className="btn-primary">+ Add Product</button>
        )}
      </div>

      <Table columns={columns} data={products} loading={loading} emptyMessage="No products yet. Add one!" />

      <Modal
        isOpen={!!modal}
        onClose={closeModal}
        title={modal === 'create' ? 'Add New Product' : 'Edit Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Product Name *</label>
            <input className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Category</label>
            <input className="input" placeholder="e.g. Electronics" value={form.category || ''} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Current Stock</label>
              <input type="number" min="0" className="input" value={form.current_stock} onChange={(e) => setForm((p) => ({ ...p, current_stock: +e.target.value }))} />
            </div>
            <div>
              <label className="label">Reorder At</label>
              <input type="number" min="0" className="input" value={form.reorder_threshold} onChange={(e) => setForm((p) => ({ ...p, reorder_threshold: +e.target.value }))} />
            </div>
            <div>
              <label className="label">Lead Time (days)</label>
              <input type="number" min="1" className="input" value={form.lead_time_days} onChange={(e) => setForm((p) => ({ ...p, lead_time_days: +e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Saving...' : modal === 'create' ? 'Create Product' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
