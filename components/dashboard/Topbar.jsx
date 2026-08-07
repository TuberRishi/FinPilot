'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search, Command, LogOut } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import CommandPalette from './CommandPalette';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/workspace': 'AI Workspace',
  '/dashboard/goals': 'Financial Goals',
  '/dashboard/portfolio': 'Portfolio Intelligence',
  '/dashboard/health': 'Financial Wellness',
  '/dashboard/reports': 'Decision Reports',
  '/dashboard/settings': 'Settings',
};

const mockNotifications = [
  { id: 1, text: '🎯 Emergency Fund goal achieved!', time: '2h ago', read: false },
  { id: 2, text: '📊 Your portfolio is up +2.3% this week', time: '5h ago', read: false },
  { id: 3, text: '💡 Tax-saving deadline approaching', time: '1d ago', read: true },
  { id: 4, text: '✅ SIP of ₹10,000 processed', time: '2d ago', read: true },
];

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const title = pageTitles[pathname] || 'Dashboard';
  
  const [user, setUser] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(console.error);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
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

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const unreadCount = mockNotifications.filter(n => !n.read).length;

  return (
    <>
      <header style={{
        height: 'var(--topbar-height)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-base)',
        flexShrink: 0,
      }}>
        {/* Left: Title */}
        <h1 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 600, fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        
        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Search (opens palette) */}
          <button
            onClick={() => setPaletteOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 16px', borderRadius: 'var(--radius-full)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              color: 'var(--text-tertiary)', fontSize: '0.85rem',
              transition: 'all var(--transition-fast)', cursor: 'pointer',
            }}
          >
            <Search size={14} />
            <span>Search...</span>
            <kbd style={{
              background: 'var(--bg-surface)', padding: '2px 6px', borderRadius: '4px',
              fontSize: '0.7rem', border: '1px solid var(--border-subtle)', color: 'var(--text-tertiary)',
              display: 'flex', alignItems: 'center', gap: '2px',
            }}>
              <Command size={10} /> K
            </kbd>
          </button>

          {/* Notification */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              style={{
                color: 'var(--text-secondary)', padding: '8px', borderRadius: 'var(--radius-md)',
                transition: 'all var(--transition-fast)', position: 'relative',
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '4px', right: '4px',
                  width: '9px', height: '9px', borderRadius: '50%',
                  background: 'var(--danger)', border: '2px solid var(--bg-base)',
                }} />
              )}
            </button>

            {/* Notification Dropdown */}
            {notifOpen && (
              <>
                {/* Invisible click-away overlay */}
                <div
                  onClick={() => setNotifOpen(false)}
                  style={{ position: 'fixed', inset: 0, zIndex: 999 }}
                />
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  width: '340px', background: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 16px 48px hsla(0, 0%, 0%, 0.4)',
                  zIndex: 1000, overflow: 'hidden',
                  animation: 'fadeInUp 0.2s var(--ease-out) forwards',
                }}>
                  <div style={{
                    padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Notifications</span>
                    {unreadCount > 0 && (
                      <span style={{
                        fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                        background: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600,
                      }}>
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {mockNotifications.map(n => (
                      <div key={n.id} style={{
                        padding: '12px 18px',
                        borderBottom: '1px solid var(--border-subtle)',
                        background: n.read ? 'transparent' : 'var(--primary-soft)',
                        transition: 'background var(--transition-fast)',
                      }}>
                        <p style={{
                          fontSize: '0.84rem', marginBottom: '4px',
                          color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)',
                          fontWeight: n.read ? 400 : 500,
                        }}>
                          {n.text}
                        </p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div style={{ width: '1px', height: '24px', background: 'var(--border-subtle)' }} />

          {/* Profile Area */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name || 'Guest'}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Pro Member</span>
            </div>
            
            <div style={{
              width: '34px', height: '34px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.9rem', color: 'white',
              boxShadow: '0 0 0 2px var(--bg-base), 0 0 0 3px var(--border-strong)',
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'G'}
            </div>

            <button onClick={handleLogout} title="Log out" style={{
              color: 'var(--text-tertiary)', padding: '6px', borderRadius: '8px',
              marginLeft: '4px', transition: 'all var(--transition-fast)',
            }} onMouseOver={e => e.currentTarget.style.color = 'var(--danger)'}
               onMouseOut={e => e.currentTarget.style.color = 'var(--text-tertiary)'}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Command Palette (rendered outside header to avoid overflow clipping) */}
      <CommandPalette isOpen={paletteOpen} onClose={closePalette} />
    </>
  );
}
