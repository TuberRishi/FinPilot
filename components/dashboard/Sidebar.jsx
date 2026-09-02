'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Compass, Target, PieChart, Heart, FileText, Settings, Sparkles, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useState } from 'react';

const mainItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: 'AI Workspace', path: '/dashboard/workspace', icon: Compass },
];

const lifeItems = [
  { label: 'Goals', path: '/dashboard/goals', icon: Target },
  { label: 'Portfolio', path: '/dashboard/portfolio', icon: PieChart },
  { label: 'Health Score', path: '/dashboard/health', icon: Heart },
  { label: 'Reports', path: '/dashboard/reports', icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const isActive = (path, exact) => exact ? pathname === path : pathname?.startsWith(path);

  return (
    <aside style={{
      width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      padding: collapsed ? '20px 10px' : '20px 14px',
      transition: 'width var(--transition-base), padding var(--transition-base)',
      position: 'relative',
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        marginBottom: '32px', padding: collapsed ? '0 6px' : '0 10px',
        overflow: 'hidden', whiteSpace: 'nowrap',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
        }}>
          <Sparkles size={18} />
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <h2 style={{ fontSize: '1.1rem', margin: 0, fontWeight: 700, lineHeight: 1.2 }}>FinPilot</h2>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', letterSpacing: '0.05em' }}>AGENTIC AI</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
        <Section title="Main" items={mainItems} isActive={isActive} collapsed={collapsed} />
        <Section title="Financial Life" items={lifeItems} isActive={isActive} collapsed={collapsed} />
      </nav>

      {/* Bottom area */}
      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <NavItem item={{ label: 'Settings', path: '/dashboard/settings', icon: Settings }} isActive={isActive} collapsed={collapsed} />
        
        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '12px', padding: '10px 12px', borderRadius: 'var(--radius-md)',
            color: 'var(--text-tertiary)', transition: 'all var(--transition-fast)',
            width: '100%', fontSize: '0.85rem',
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> Collapse</>}
        </button>
      </div>
    </aside>
  );
}

function Section({ title, items, isActive, collapsed }) {
  return (
    <div>
      {!collapsed && (
        <div style={{
          fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '0.08em',
          marginBottom: '8px', padding: '0 12px',
        }}>
          {title}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {items.map(item => <NavItem key={item.path} item={item} isActive={isActive} collapsed={collapsed} />)}
      </div>
    </div>
  );
}

function NavItem({ item, isActive, collapsed }) {
  const active = isActive(item.path, item.exact);
  return (
    <Link href={item.path} title={collapsed ? item.label : undefined} style={{
      display: 'flex', alignItems: 'center',
      justifyContent: collapsed ? 'center' : 'flex-start',
      gap: '12px', padding: collapsed ? '12px' : '10px 12px',
      borderRadius: 'var(--radius-md)',
      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
      background: active ? 'var(--primary-soft)' : 'transparent',
      transition: 'all var(--transition-fast)',
      textDecoration: 'none',
      fontWeight: active ? 600 : 500,
      fontSize: '0.88rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Active indicator bar */}
      {active && (
        <div style={{
          position: 'absolute', left: 0, top: '20%', bottom: '20%',
          width: '3px', borderRadius: '0 3px 3px 0',
          background: 'var(--primary)',
          boxShadow: '0 0 8px var(--primary-glow)',
        }} />
      )}
      <item.icon size={18} style={{
        color: active ? 'var(--primary)' : 'inherit',
        flexShrink: 0,
      }} />
      {!collapsed && item.label}
    </Link>
  );
}
