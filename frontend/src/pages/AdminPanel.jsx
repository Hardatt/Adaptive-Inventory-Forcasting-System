import { useState } from 'react';
import { StatusBadge } from '../components/common/Badge';
import Alert from '../components/common/Alert';
import Loading from '../components/common/Loading';
import useFetch from '../hooks/useFetch';
import { listUsers, updateUserRole } from '../api/auth';
import { getLogs } from '../api/logs';

const AdminPanel = () => {
  const { data: userData, loading: usersLoading, refetch: refetchUsers } = useFetch(listUsers);
  const { data: logData, loading: logsLoading } = useFetch(getLogs);

  const [alert, setAlert] = useState(null);
  const [updatingRole, setUpdatingRole] = useState(null);
  const [activeTab, setActiveTab] = useState('users');
  const [logFilter, setLogFilter] = useState('');

  const users = userData?.users || [];
  const logs = (logData?.logs || []).filter((l) => !logFilter || l.event_type === logFilter);

  const handleRoleUpdate = async (userId, newRole) => {
    setUpdatingRole(userId);
    try {
      await updateUserRole(userId, newRole);
      setAlert({ type: 'success', msg: `User role updated to ${newRole}.` });
      refetchUsers();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Role update failed.' });
    } finally {
      setUpdatingRole(null);
    }
  };

  const eventColors = {
    AUTH: 'bg-blue-50 text-blue-700',
    ORDER: 'bg-purple-50 text-purple-700',
    FORECAST: 'bg-indigo-50 text-indigo-700',
    PRODUCT: 'bg-green-50 text-green-700',
    SALE: 'bg-yellow-50 text-yellow-700',
    LLM: 'bg-pink-50 text-pink-700',
    SYSTEM: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="space-y-6">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-0">
        {['users', 'logs'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize -mb-px ${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'users' ? `👥 Users (${users.length})` : `📋 Audit Logs`}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">User Management</h3>
          {usersLoading ? (
            <Loading />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="th">Name</th>
                    <th className="th">Email</th>
                    <th className="th">Role</th>
                    <th className="th">Joined</th>
                    <th className="th">Change Role</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="table-row">
                      <td className="td font-medium text-gray-900">{u.name}</td>
                      <td className="td text-gray-500">{u.email}</td>
                      <td className="td"><StatusBadge status={u.role} /></td>
                      <td className="td text-gray-400 text-xs">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="td">
                        <select
                          className="input w-28 text-xs py-1"
                          value={u.role}
                          onChange={(e) => handleRoleUpdate(u.id, e.target.value)}
                          disabled={updatingRole === u.id}
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="text-base font-semibold text-gray-900">Audit Logs</h3>
            <div className="flex gap-2 flex-wrap">
              {['', 'AUTH', 'ORDER', 'FORECAST', 'PRODUCT', 'SALE', 'LLM', 'SYSTEM'].map((type) => (
                <button
                  key={type}
                  onClick={() => setLogFilter(type)}
                  className={`btn btn-sm ${logFilter === type ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {type || 'All'}
                </button>
              ))}
            </div>
          </div>

          {logsLoading ? (
            <Loading />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="th">Time</th>
                    <th className="th">User</th>
                    <th className="th">Event</th>
                    <th className="th">Endpoint</th>
                    <th className="th">Status</th>
                    <th className="th">Correlation ID</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="td text-center py-8 text-gray-400">No logs found.</td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="table-row">
                        <td className="td text-gray-400">
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                        </td>
                        <td className="td">{log.user?.name || <span className="text-gray-400">Guest</span>}</td>
                        <td className="td">
                          <span className={`badge ${eventColors[log.event_type] || eventColors.SYSTEM}`}>
                            {log.event_type}
                          </span>
                        </td>
                        <td className="td font-mono text-gray-600 max-w-xs truncate">{log.endpoint}</td>
                        <td className="td">
                          <span className={`font-semibold ${
                            log.status_code >= 400 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {log.status_code}
                          </span>
                        </td>
                        <td className="td font-mono text-gray-400 text-xs truncate max-w-xs" title={log.correlation_id}>
                          {log.correlation_id?.slice(0, 8)}...
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
