import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatCard } from '../components/common/Card';
import { StatusBadge } from '../components/common/Badge';
import Loading from '../components/common/Loading';
import { getProducts } from '../api/products';
import { getSalesSummary } from '../api/sales';
import { getOrders } from '../api/orders';
import { getLatestForecasts } from '../api/forecasts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [forecasts, setForecasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, s, o, f] = await Promise.all([
          getProducts(),
          getSalesSummary(),
          getOrders({ status: 'PENDING' }),
          getLatestForecasts(),
        ]);
        setProducts(p.data.data.products || []);
        setSummary(s.data.data);
        setOrders(o.data.data.orders || []);
        setForecasts(f.data.data.forecasts || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loading text="Loading dashboard..." />;

  const lowStock = products.filter((p) => p.current_stock < p.reorder_threshold);
  const chartData = forecasts.slice(0, 8).map((f) => ({
    name: f.product?.name?.slice(0, 10) || 'Unknown',
    forecast: parseFloat(f.forecast?.forecast_value || 0),
    stock: f.current_stock,
  }));

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="📦" label="Total Products" value={products.length} sub="in catalog" color="blue" />
        <StatCard icon="💰" label="Total Sales" value={summary?.totalQuantitySold || 0} sub="units sold" color="green" />
        <StatCard icon="⚠️" label="Low Stock" value={lowStock.length} sub="need reorder" color="yellow" />
        <StatCard icon="🛒" label="Pending Orders" value={orders.length} sub="awaiting receipt" color="purple" />
      </div>

      {/* Charts + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Forecast Chart */}
        <div className="lg:col-span-2 card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Forecast vs Stock Level</h3>
          {chartData.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No forecast data available. Record some sales first.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="stock" fill="#3b82f6" radius={[4,4,0,0]} name="Current Stock" />
                <Bar dataKey="forecast" fill="#10b981" radius={[4,4,0,0]} name="Forecast (daily avg)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Low Stock Alerts</h3>
            <Link to="/products" className="text-xs text-blue-600 hover:underline">View all</Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-sm text-gray-500">All products well stocked</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.category}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <p className="text-sm font-bold text-red-600">{p.current_stock}</p>
                    <p className="text-xs text-gray-400">/ {p.reorder_threshold}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pending Orders */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Pending Purchase Orders</h3>
          <Link to="/orders" className="text-xs text-blue-600 hover:underline">View all</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No pending orders.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2 pr-4 font-semibold">Product</th>
                  <th className="pb-2 pr-4 font-semibold">Qty</th>
                  <th className="pb-2 pr-4 font-semibold">Order Date</th>
                  <th className="pb-2 font-semibold">Expected</th>
                  <th className="pb-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-2 pr-4 text-sm text-gray-900">{o.product?.name}</td>
                    <td className="py-2 pr-4 text-sm">{o.quantity_ordered}</td>
                    <td className="py-2 pr-4 text-sm text-gray-500">{o.order_date}</td>
                    <td className="py-2 text-sm text-gray-500">{o.expected_arrival_date || '—'}</td>
                    <td className="py-2"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
