import { useState } from 'react';
import Alert from '../components/common/Alert';
import Loading from '../components/common/Loading';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { getLatestForecasts, getForecasts, triggerForecast } from '../api/forecasts';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const Forecasts = () => {
  const { isAdmin } = useAuth();
  const { data, loading, refetch } = useFetch(getLatestForecasts);
  const [alert, setAlert] = useState(null);
  const [triggering, setTriggering] = useState(null);
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');
  const [filtered, setFiltered] = useState(null);
  const [filterLoading, setFilterLoading] = useState(false);

  const forecasts = data?.forecasts || [];

  const handleTrigger = async (productId) => {
    setTriggering(productId);
    try {
      await triggerForecast(productId);
      setAlert({ type: 'success', msg: 'Forecast recalculated.' });
      refetch();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Trigger failed.' });
    } finally {
      setTriggering(null);
    }
  };

  const handleFilter = async () => {
    setFilterLoading(true);
    try {
      const res = await getForecasts({ start: filterStart, end: filterEnd });
      setFiltered(res.data.data.forecasts);
    } catch {
      setAlert({ type: 'error', msg: 'Failed to filter forecasts.' });
    } finally {
      setFilterLoading(false);
    }
  };

  const displayData = filtered || forecasts;

  const chartData = forecasts
    .filter((f) => f.forecast?.forecast_value)
    .map((f) => ({
      name: f.product?.name?.slice(0, 12) || 'Unknown',
      forecast: parseFloat(f.forecast?.forecast_value || 0),
      stock: f.current_stock,
      threshold: f.reorder_threshold,
    }));

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      {/* Chart */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Demand Forecast Overview</h3>
        {chartData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">
            No forecast data yet. Record sales to generate forecasts.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="forecast" stroke="#3b82f6" strokeWidth={2} dot={true} name="Avg Daily Forecast" />
              <Line type="monotone" dataKey="stock" stroke="#10b981" strokeWidth={2} dot={false} name="Current Stock" />
              <Line type="monotone" dataKey="threshold" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Reorder Threshold" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Date Range Filter */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Filter Forecast History</h3>
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="label">Start Date</label>
            <input type="date" className="input w-40" value={filterStart} onChange={(e) => setFilterStart(e.target.value)} />
          </div>
          <div>
            <label className="label">End Date</label>
            <input type="date" className="input w-40" value={filterEnd} onChange={(e) => setFilterEnd(e.target.value)} />
          </div>
          <button onClick={handleFilter} disabled={filterLoading} className="btn-primary">
            {filterLoading ? 'Filtering...' : 'Apply Filter'}
          </button>
          {filtered && (
            <button onClick={() => setFiltered(null)} className="btn-secondary">Clear</button>
          )}
        </div>
      </div>

      {/* Forecast Table */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          {filtered ? 'Filtered Forecasts' : 'Latest Forecasts by Product'}
        </h3>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="th">Product</th>
                <th className="th">Category</th>
                <th className="th">Forecast (daily avg)</th>
                <th className="th">Period</th>
                <th className="th">Stock / Threshold</th>
                {isAdmin && <th className="th">Actions</th>}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {displayData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="td text-center py-10 text-gray-400">No forecast data.</td>
                </tr>
              ) : (
                displayData.map((item) => {
                  const f = item.forecast || item;
                  const prod = item.product || f.product;
                  const stock = item.current_stock ?? '—';
                  const threshold = item.reorder_threshold ?? '—';

                  return (
                    <tr key={f.id || prod?.id} className="table-row">
                      <td className="td font-medium text-gray-900">{prod?.name || '—'}</td>
                      <td className="td text-gray-500">{prod?.category || '—'}</td>
                      <td className="td">
                        <span className="font-semibold text-blue-700">
                          {f?.forecast_value ? parseFloat(f.forecast_value).toFixed(2) : '—'}
                        </span>
                      </td>
                      <td className="td text-gray-500 text-xs">
                        {f?.date_range_start && f?.date_range_end
                          ? `${f.date_range_start} → ${f.date_range_end}`
                          : '—'}
                      </td>
                      <td className="td">
                        <span className={stock < threshold ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                          {stock}
                        </span>
                        <span className="text-gray-400"> / {threshold}</span>
                      </td>
                      {isAdmin && (
                        <td className="td">
                          <button
                            onClick={() => handleTrigger(prod?.id)}
                            disabled={triggering === prod?.id}
                            className="btn btn-secondary btn-sm"
                          >
                            {triggering === prod?.id ? '...' : 'Recalculate'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Forecasts;
