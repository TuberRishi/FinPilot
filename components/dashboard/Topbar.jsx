'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import CommandPalette from './CommandPalette';
import FinPilotLogo from '../common/FinPilotLogo';

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/dashboard/workspace', label: 'AI Workspace' },
  { path: '/dashboard/goals', label: 'Goals' },
  { path: '/dashboard/portfolio', label: 'Portfolio' },
  { path: '/dashboard/health', label: 'Health' },
  { path: '/dashboard/reports', label: 'Reports' },
];

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => { if (data.user) setUser(data.user); })
      .catch(console.error);
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications?limit=10');
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e) => {
      if (!e.target.closest('[data-notif-container]')) setNotifOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [notifOpen]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error('Failed to mark all read:', e);
    }
  };

  const formatTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const userName = user?.name || 'User';

  return (
    <>
      {/* ═══ Stitch Topbar: fixed h-14, bg-background-base, border-b ═══ */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: 'var(--bg-base)', borderBottom: '1px solid var(--border-subtle)',
      }}>
        <div className="topbar-header" style={{
          height: 56, width: '100%', padding: '0 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* ─── Left: Logo + Nav ─── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
              <FinPilotLogo size={32} />
              <span className="text-headline-sm" style={{ color: 'var(--text-primary)', fontWeight: 500, letterSpacing: '-0.01em' }}>
                FinPilot
              </span>
            </Link>

            <nav className="topbar-nav" style={{ display: 'flex', alignItems: 'center', gap: 16, height: 56 }}>
              {navItems.map(item => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`nav-link${pathname === item.path ? ' active' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* ─── Right: Search + Notifications + Settings + Profile ─── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Search pill — Stitch exact */}
            <button
              className="topbar-search"
              onClick={() => setPaletteOpen(true)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: 16, padding: '4px 8px',
                background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                borderRadius: 4, color: 'var(--text-secondary)',
                transition: 'all var(--transition-fast)', cursor: 'pointer',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>search</span>
                <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>Search...</span>
              </span>
              <kbd style={{
                padding: '2px 6px', background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)', borderRadius: 4,
                fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)',
              }}>⌘K</kbd>
            </button>

            {/* Action icons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* Notifications */}
              <div style={{ position: 'relative' }} data-notif-container>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label="Notifications"
                  style={{
                    position: 'relative', padding: 6, borderRadius: 4,
                    color: 'var(--text-secondary)', transition: 'all var(--transition-fast)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>notifications</span>
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: 4, right: 4,
                      width: 14, height: 14, borderRadius: 9999,
                      background: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1,
                    }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {notifOpen && (
                  <div className="notif-dropdown" style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: 8,
                    width: 360, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                    borderRadius: 8, overflow: 'hidden', zIndex: 100,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  }}>
                    <div style={{
                      padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}>
                      <span className="text-headline-sm" style={{ fontWeight: 600 }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--secondary)', fontSize: 11 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>done_all</span>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                          <span className="text-body-sm">No notifications</span>
                        </div>
                      ) : (
                        notifications.map((n, i) => (
                          <div key={n._id || i} style={{
                            padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'flex-start',
                            borderBottom: '1px solid var(--border-subtle)',
                            background: n.read ? 'transparent' : 'rgba(135, 129, 255, 0.03)',
                            cursor: 'pointer', transition: 'background var(--transition-fast)',
                          }}>
                            <div style={{
                              width: 8, height: 8, borderRadius: 9999, marginTop: 6, flexShrink: 0,
                              background: n.read ? 'var(--bg-container-high)' : 'var(--primary-container)',
                            }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div className="text-body-sm" style={{ fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                                {n.title || n.message}
                              </div>
                              {n.body && (
                                <div className="text-body-sm" style={{ color: 'var(--text-tertiary)', marginTop: 2 }}>
                                  {n.body}
                                </div>
                              )}
                              <div className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginTop: 4 }}>
                                {n.timestamp ? formatTimeAgo(n.timestamp) : ''}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Settings — hidden on mobile to avoid redundancy with profile avatar */}
              <Link
                href="/dashboard/settings"
                className="desktop-only"
                style={{
                  padding: 6, borderRadius: 4,
                  color: 'var(--text-secondary)', transition: 'all var(--transition-fast)',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>settings</span>
              </Link>
            </div>

            {/* Divider */}
            <div className="topbar-divider" style={{ height: 16, width: 1, background: 'var(--border-subtle)' }} />

            {/* Profile */}
            <Link href="/dashboard/settings" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 4px 4px 4px', borderRadius: 4, transition: 'all var(--transition-fast)' }}>
              <img
                src="/avatar.png"
                alt="Profile"
                style={{
                  width: 32, height: 32, borderRadius: 9999,
                  objectFit: 'cover', border: '1px solid var(--border-subtle)',
                }}
              />
              <span className="text-label-md topbar-profile-name" style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                {userName.split(' ')[0]}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {paletteOpen && <CommandPalette onClose={closePalette} />}
    </>
  );
}
