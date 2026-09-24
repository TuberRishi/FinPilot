'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/dashboard/workspace', label: 'AI Chat', icon: 'smart_toy' },
  { path: '/dashboard/goals', label: 'Goals', icon: 'track_changes' },
  { path: '/dashboard/portfolio', label: 'Portfolio', icon: 'pie_chart' },
  { path: '/dashboard/health', label: 'Health', icon: 'monitor_heart' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav mobile-only" aria-label="Mobile Navigation">
      <div className="bottom-nav-inner">
        {tabs.map(tab => {
          const isActive = tab.path === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(tab.path);

          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`bottom-nav-item${isActive ? ' active' : ''}`}
            >
              <span className="material-symbols-outlined bottom-nav-icon">{tab.icon}</span>
              <span className="bottom-nav-label">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
