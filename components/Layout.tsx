import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icons } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  user?: any;
}

const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', name: 'Risk Dashboard', icon: Icons.Chart },
    { path: '/customers', name: 'Corporate Customers', icon: Icons.Customer },
    { path: '/indicators', name: 'Risk Indicators', icon: Icons.Lock },
    { path: '/reports', name: 'Risk Reports', icon: Icons.Badge },
    { path: '/portfolio', name: 'Upload CSV', icon: Icons.Plus }, // Added CSV upload page
  ];

  if (['/login', '/signup', '/verify'].includes(location.pathname)) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  // Handle flow-based screens that don't need a sidebar
  const isSetupFlow = user && (
    user.status === 'Pending Verification' || 
    user.status === 'Bank Setup Required' || 
    user.status === 'Portfolio Setup Required' ||
    user.status === 'Data Sources Pending' ||
    user.status === 'Risk Assessment' ||
    user.status === 'Risk Mitigation'
  );

  if (isSetupFlow) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full transition-all duration-300">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
             <Icons.Shield />
          </div>
          <span className="text-xl font-bold tracking-tight">CashFlowAI</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.fullName || 'User Name'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role || 'Role'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;