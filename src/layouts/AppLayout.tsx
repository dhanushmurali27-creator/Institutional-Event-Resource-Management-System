import { ReactNode } from 'react';
import { useAuthActions } from '../hooks/useAuth';

interface AppLayoutProps {
  children: ReactNode;
  showSidebar?: boolean;
}

export function AppLayout({ children, showSidebar = true }: AppLayoutProps) {
  const { user, logout } = useAuthActions();

  if (!showSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-lg">
        <div className="p-6">
          <h1 className="text-2xl font-bold">IERM</h1>
          <p className="text-xs text-slate-400 mt-1">Event Management</p>
        </div>

        {/* User Info */}
        {user && (
          <div className="px-6 py-4 border-t border-slate-700">
            <div className="text-sm text-slate-400">Logged in as</div>
            <div className="font-semibold text-white mt-1">{user.name}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full"></span>
              {user.role}
            </div>
            <div className="text-xs text-slate-500 mt-2">{user.department}</div>
          </div>
        )}

        {/* Logout Button */}
        <div className="absolute bottom-6 left-6 right-6">
          <button
            onClick={logout}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Navbar */}
        <nav className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              {user?.role === 'EventCoordinator' && 'Event Coordinator Dashboard'}
              {user?.role === 'HOD' && 'HOD Approval Center'}
              {user?.role === 'Dean' && 'Dean Review Dashboard'}
              {user?.role === 'InstitutionalHead' && 'Institutional Head Review'}
              {user?.role === 'AdminITC' && 'Venue Management'}
            </h2>
            <div className="text-sm text-gray-600">{new Date().toLocaleDateString()}</div>
          </div>
        </nav>

        {/* Page Content */}
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
