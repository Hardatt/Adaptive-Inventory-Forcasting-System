import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', sub: 'Overview of your inventory' },
  '/products':  { title: 'Products', sub: 'Manage your product catalog' },
  '/sales':     { title: 'Sales', sub: 'Record and track sales' },
  '/forecasts': { title: 'Forecasts', sub: 'Demand forecasting & analytics' },
  '/orders':    { title: 'Purchase Orders', sub: 'Manage purchase orders' },
  '/llm':       { title: 'AI Parser', sub: 'Extract data from unstructured text' },
  '/admin':     { title: 'Admin Panel', sub: 'User management & system logs' },
};

const Navbar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const page = pageTitles[location.pathname] || { title: 'Inventory System', sub: '' };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">{page.title}</h1>
        {page.sub && <p className="text-xs text-gray-500 mt-0.5">{page.sub}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.email}</p>
        </div>
        <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-white text-sm font-semibold">{user?.name?.[0]?.toUpperCase()}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
