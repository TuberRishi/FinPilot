'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search, Command, LogOut, CheckCheck, Sparkles } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import CommandPalette from './CommandPalette';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/workspace': 'AI Workspace',
  '/dashboard/goals': 'Financial Goals',
  '/dashboard/portfolio': 'Portfolio Intelligence',
  '/dashboard/health': 'Financial Wellness',
  '/dashboard/reports': 'Monthly Reports',
  '/dashboard/settings': 'Settings',
};

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const title = pageTitles[pathname] || 'Dashboard';
  
  const [user, setUser] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotif, setSelectedNotif] = useState(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(console.error);
  }, []);

  // Fetch live notifications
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
    // Refresh every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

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

  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const formatTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'var(--danger)';
      case 'medium': return 'var(--warning)';
      case 'low': return 'var(--success)';
      default: return 'var(--primary)';
    }
  };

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
                  position: 'absolute', top: '2px', right: '2px',
                  minWidth: '16px', height: '16px', borderRadius: 'var(--radius-full)',
                  background: 'var(--danger)', border: '2px solid var(--bg-base)',
                  fontSize: '0.6rem', fontWeight: 700, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '0 3px',
                }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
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
                  width: '380px', background: 'var(--bg-surface)',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {unreadCount > 0 && (
                        <>
                          <span style={{
                            fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                            background: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600,
                          }}>
                            {unreadCount} new
                          </span>
                          <button
                            onClick={handleMarkAllRead}
                            title="Mark all as read"
                            style={{
                              color: 'var(--text-tertiary)', padding: '4px',
                              borderRadius: '4px', transition: 'color var(--transition-fast)',
                            }}
                          >
                            <CheckCheck size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{
                        padding: '32px 18px', textAlign: 'center',
                        color: 'var(--text-tertiary)', fontSize: '0.85rem',
                      }}>
                        No notifications yet. Run the news processor to generate alerts!
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.notificationId} 
                          onClick={() => {
                            if (!n.read) {
                              fetch('/api/notifications', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ notificationId: n.notificationId }),
                              }).then(() => {
                                setNotifications(prev => prev.map(x => x.notificationId === n.notificationId ? { ...x, read: true } : x));
                                setUnreadCount(prev => Math.max(0, prev - 1));
                              }).catch(console.error);
                            }
                            setSelectedNotif(n);
                            setNotifOpen(false);
                          }}
                          style={{
                          padding: '12px 18px',
                          borderBottom: '1px solid var(--border-subtle)',
                          background: n.read ? 'transparent' : 'hsla(250, 80%, 65%, 0.05)',
                          transition: 'background var(--transition-fast)',
                          cursor: 'pointer',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            {/* Severity dot */}
                            <div style={{
                              width: '8px', height: '8px', borderRadius: '50%',
                              background: getSeverityColor(n.severity),
                              marginTop: '6px', flexShrink: 0,
                              boxShadow: `0 0 6px ${getSeverityColor(n.severity)}40`,
                            }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{
                                fontSize: '0.84rem', marginBottom: '4px',
                                color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)',
                                fontWeight: n.read ? 400 : 600,
                              }}>
                                {n.title}
                              </p>
                              {n.sourceHeadline && (
                                <p style={{
                                  fontSize: '0.78rem', color: 'var(--text-tertiary)',
                                  marginBottom: '4px', lineHeight: 1.4,
                                  overflow: 'hidden', textOverflow: 'ellipsis',
                                  display: '-webkit-box', WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                }}>
                                  {n.sourceHeadline}
                                </p>
                              )}
                              <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                                {formatTimeAgo(n.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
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

      {/* Notification Detailed Modal */}
      {selectedNotif && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(6px)',
          padding: '20px',
          animation: 'fadeIn 0.2s ease-out forwards',
        }}>
          {/* Clickaway */}
          <div style={{ position: 'absolute', inset: 0 }} onClick={() => setSelectedNotif(null)} />
          
          <div className="glass-panel" style={{
            position: 'relative', width: '100%', maxWidth: '520px',
            padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px',
            animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}>
            <button onClick={() => setSelectedNotif(null)} style={{
              position: 'absolute', top: '16px', right: '16px',
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              width: '28px', height: '28px', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)',
            }}>✕</button>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{
                  padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600,
                  background: 'var(--bg-elevated)', color: getSeverityColor(selectedNotif.severity),
                  border: `1px solid ${getSeverityColor(selectedNotif.severity)}40`,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {selectedNotif.type.replace('-', ' ')}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  {formatTimeAgo(selectedNotif.createdAt)}
                </span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, margin: '0 0 12px 0', lineHeight: 1.3 }}>
                {selectedNotif.title}
              </h3>
              {selectedNotif.sourceHeadline && (
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  "{selectedNotif.sourceHeadline}"
                </p>
              )}
            </div>

            {selectedNotif.impactDetails?.affectedSectors && (
              <div style={{
                background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)', padding: '16px',
              }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--text-primary)' }}>
                  Causal Ripple Simulation — Affected Sectors
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedNotif.impactDetails.affectedSectors.slice(0, 5).map((sector, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)',
                    }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{sector.label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                          {sector.probability}% prob
                        </span>
                        <span style={{
                          fontSize: '0.85rem', fontWeight: 600,
                          color: sector.direction === 'positive' ? 'var(--success)' : 'var(--danger)'
                        }}>
                          {sector.direction === 'positive' ? '+' : ''}{(sector.meanImpact * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedNotif.impactDetails.portfolioRelevance && (
                  <p style={{
                    fontSize: '0.8rem', margin: '12px 0 0 0',
                    color: 'var(--text-secondary)', fontStyle: 'italic',
                  }}>
                    💡 {selectedNotif.impactDetails.portfolioRelevance}
                  </p>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button
                onClick={() => {
                  const query = encodeURIComponent(`How does the news "${selectedNotif.sourceHeadline || selectedNotif.title}" affect my specific portfolio and goals? Should I rebalance?`);
                  router.push(`/dashboard/workspace?q=${query}`);
                }}
                style={{
                  flex: 1, padding: '12px', borderRadius: 'var(--radius-md)',
                  background: 'var(--primary)', color: 'white',
                  fontWeight: 600, fontSize: '0.9rem', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  boxShadow: 'var(--shadow-glow-primary)', transition: 'all var(--transition-fast)',
                }}
              >
                <Sparkles size={16} />
                Analyze with FinPilot AI
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
