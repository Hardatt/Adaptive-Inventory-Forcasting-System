import { useState } from 'react';
import Table from '../components/common/Table';
import { StatusBadge } from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { getOrders, autoCreateOrders, receiveOrder, cancelOrder } from '../api/orders';

const Orders = () => {
  const { isAdmin } = useAuth();
  const { data, loading, refetch } = useFetch(getOrders);
  const [alert, setAlert] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [filter, setFilter] = useState('');

  const orders = (data?.orders || []).filter((o) => !filter || o.status === filter);

  const handleAutoCreate = async () => {
    setProcessing('auto');
    try {
      const res = await autoCreateOrders();
      setAlert({ type: 'success', msg: res.data.message });
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Auto-order failed.' });
    } finally {
      setProcessing(null);
    }
  };

  const handleReceive = async (id) => {
    setProcessing(id);
    try {
      await receiveOrder(id);
      setAlert({ type: 'success', msg: 'Order received. Stock updated.' });
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Failed to receive order.' });
    } finally {
      setProcessing(null);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this order?')) return;
    setProcessing(id);
    try {
      await cancelOrder(id);
      setAlert({ type: 'success', msg: 'Order cancelled.' });
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Cancel failed.' });
    } finally {
      setProcessing(null);
    }
  };

  const columns = [
    { key: 'id', label: '#', width: '60px' },
    { key: 'product', label: 'Product', render: (_, row) => row.product?.name || '—' },
    { key: 'quantity_ordered', label: 'Qty Ordered' },
    { key: 'order_date', label: 'Order Date' },
    { key: 'expected_arrival_date', label: 'Expected', render: (v) => v || '—' },
    { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
    ...(isAdmin ? [{
      key: 'actions', label: 'Actions',
      render: (_, row) => row.status === 'PENDING' ? (
        <div className="flex gap-2">
          <button
            onClick={() => handleReceive(row.id)}
            disabled={processing === row.id}
            className="btn btn-success btn-sm"
          >
            {processing === row.id ? '...' : 'Receive'}
          </button>
          <button
            onClick={() => handleCancel(row.id)}
            disabled={processing === row.id}
            className="btn btn-danger btn-sm"
          >
            Cancel
          </button>
        </div>
      ) : null,
    }] : []),
  ];

  return (
    <div className="space-y-4">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {['', 'PENDING', 'RECEIVED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
        {isAdmin && (
          <button
            onClick={handleAutoCreate}
            disabled={processing === 'auto'}
            className="btn-primary"
          >
            {processing === 'auto' ? 'Creating...' : '⚡ Auto-Create Orders'}
          </button>
        )}
      </div>

      <Table columns={columns} data={orders} loading={loading} emptyMessage="No orders found." />
    </div>
  );
};

export default Orders;
