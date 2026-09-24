import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="dashboard-footer" style={{
      width: '100%', background: 'var(--bg-base)',
      borderTop: '1px solid var(--border-subtle)', padding: 'var(--space-lg) 0',
    }}>
      <div style={{
        width: '100%', padding: '0 var(--margin)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 'var(--space-md)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>
            © 2025 FinPilot Technologies. All rights reserved.
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
          <Link href="/" className="text-label-md" style={{ color: 'var(--text-secondary)', transition: 'color var(--transition-fast)' }}>
            Platform Overview
          </Link>
          <Link href="/dashboard/settings" className="text-label-md" style={{ color: 'var(--text-secondary)', transition: 'color var(--transition-fast)' }}>
            Security &amp; Compliance
          </Link>
          <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
            <span style={{ width: 6, height: 6, borderRadius: 'var(--radius-full)', background: 'var(--secondary)' }} />
            <span className="text-label-sm" style={{ color: 'var(--secondary)' }}>Systems Operational</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
