import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Sales from './pages/Sales';
import Forecasts from './pages/Forecasts';
import Orders from './pages/Orders';
import LLMParser from './pages/LLMParser';
import AdminPanel from './pages/AdminPanel';
import Loading from './components/common/Loading';

// ─── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
};

// ─── App Shell ────────────────────────────────────────────────────────────────
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Protected */}
      <Route
        path="/dashboard"
        element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
      />
      <Route
        path="/products"
        element={<ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>}
      />
      <Route
        path="/sales"
        element={<ProtectedRoute><Layout><Sales /></Layout></ProtectedRoute>}
      />
      <Route
        path="/forecasts"
        element={<ProtectedRoute><Layout><Forecasts /></Layout></ProtectedRoute>}
      />
      <Route
        path="/orders"
        element={<ProtectedRoute><Layout><Orders /></Layout></ProtectedRoute>}
      />
      <Route
        path="/llm"
        element={<ProtectedRoute><Layout><LLMParser /></Layout></ProtectedRoute>}
      />
      <Route
        path="/admin"
        element={<ProtectedRoute adminOnly><Layout><AdminPanel /></Layout></ProtectedRoute>}
      />

      {/* Default */}
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
