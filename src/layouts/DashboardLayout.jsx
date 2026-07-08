import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/workspace': 'Workspace',
  '/dashboard/goals': 'Financial Goals',
  '/dashboard/portfolio': 'Portfolio Intelligence',
  '/dashboard/health': 'Financial Wellness',
  '/dashboard/reports': 'Decision Reports',
};

export default function DashboardLayout() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Dashboard';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="topbar-title">{title}</h1>
          </div>
          <div className="topbar-right">
            <button className="btn-icon" title="Search">
              <Search size={18} />
            </button>
            <button className="btn-icon" title="Notifications">
              <Bell size={18} />
            </button>
            <div className="topbar-avatar">U</div>
          </div>
        </header>
        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
