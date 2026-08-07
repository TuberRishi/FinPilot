import { FileText } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
        <FileText size={32} color="var(--primary-light)" />
        <h2 style={{ margin: 0, fontSize: '1.75rem' }}>Decision Reports</h2>
      </div>
      <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>Decision Reports module is under construction in the new App Router architecture.</p>
      </div>
    </div>
  );
}
