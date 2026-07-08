import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Target,
  PieChart,
  Heart,
  FileText,
  Settings,
  Sparkles,
} from 'lucide-react';

const mainItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Workspace', path: '/dashboard/workspace', icon: Compass },
];

const lifeItems = [
  { label: 'Goals', path: '/dashboard/goals', icon: Target },
  { label: 'Portfolio', path: '/dashboard/portfolio', icon: PieChart },
  { label: 'Financial Health', path: '/dashboard/health', icon: Heart },
];

const intelligenceItems = [
  { label: 'Reports', path: '/dashboard/reports', icon: FileText },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Sparkles size={20} />
        </div>
        <div>
          <h2>FinPilot AI</h2>
          <span>Financial Intelligence</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section">Main</div>
        {mainItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            {item.label}
          </NavLink>
        ))}

        <div className="sidebar-section">Financial Life</div>
        {lifeItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            {item.label}
          </NavLink>
        ))}

        <div className="sidebar-section">Intelligence</div>
        {intelligenceItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <NavLink to="/dashboard" className="sidebar-link" style={{ color: 'var(--text-tertiary)' }}>
          <Settings size={18} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}
