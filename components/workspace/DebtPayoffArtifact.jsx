'use client';

export default function DebtPayoffArtifact({ artifact }) {
  if (!artifact) return null;

  const {
    avalanche = {},
    snowball = {},
    interestSaved = 0,
    monthsAccelerated = 0,
    recommendedStrategy = 'Debt Avalanche',
    summary = '',
  } = artifact;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* ─── Comparison KPI Cards ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Avalanche Card */}
        <div style={{
          background: 'rgba(52, 211, 153, 0.08)',
          border: '1px solid rgba(52, 211, 153, 0.3)',
          borderRadius: 8,
          padding: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>Debt Avalanche</span>
            <span style={{ fontSize: 9.5, padding: '2px 6px', borderRadius: 4, background: 'rgba(52, 211, 153, 0.2)', color: '#34d399', fontWeight: 600 }}>
              OPTIMAL
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>
            Highest APR First (Mathematical)
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginTop: 8 }}>
            ₹{Number(avalanche.totalInterestPaid || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            Total Interest • {avalanche.years || 0} years
          </div>
        </div>

        {/* Snowball Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
          padding: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>Debt Snowball</span>
            <span style={{ fontSize: 9.5, padding: '2px 6px', borderRadius: 4, background: 'rgba(255, 255, 255, 0.06)', color: 'var(--text-tertiary)' }}>
              BEHAVIORAL
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>
            Smallest Balance First
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginTop: 8 }}>
            ₹{Number(snowball.totalInterestPaid || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            Total Interest • {snowball.years || 0} years
          </div>
        </div>
      </div>

      {/* ─── Rupee Savings Highlight ─── */}
      <div style={{
        padding: '12px 16px',
        borderRadius: 8,
        background: 'rgba(108, 99, 255, 0.1)',
        border: '1px solid rgba(135, 129, 255, 0.25)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: 22, color: 'var(--primary)' }}>
          savings
        </span>
        <div style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.5 }}>
          <strong>Avalanche Strategy Advantage: </strong>
          Saves <strong>₹{interestSaved.toLocaleString('en-IN')}</strong> in pure out-of-pocket interest and accelerates total debt-freedom by <strong>{monthsAccelerated} months</strong>.
        </div>
      </div>

      {/* ─── Breakdown by Debt ─── */}
      <div style={{
        background: 'rgba(10, 10, 15, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', fontSize: 12, fontWeight: 600 }}>
          Individual Liability Interest Allocation
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, textAlign: 'left' }}>
          <thead>
            <tr style={{ color: 'var(--text-tertiary)', borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
              <th style={{ padding: '8px 12px' }}>Liability</th>
              <th style={{ padding: '8px 12px' }}>Avalanche Interest</th>
              <th style={{ padding: '8px 12px' }}>Snowball Interest</th>
            </tr>
          </thead>
          <tbody>
            {(avalanche.debts || []).map((d, i) => {
              const snowDebt = (snowball.debts || [])[i] || {};
              return (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                  <td style={{ padding: '8px 12px', fontWeight: 600 }}>{d.name}</td>
                  <td style={{ padding: '8px 12px', color: '#34d399' }}>₹{Number(d.totalInterest).toLocaleString('en-IN')}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>₹{Number(snowDebt.totalInterest || 0).toLocaleString('en-IN')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
