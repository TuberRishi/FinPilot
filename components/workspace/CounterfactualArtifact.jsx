'use client';

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export default function CounterfactualArtifact({ artifact }) {
  if (!artifact) return null;

  const {
    loanPrincipal = 4500000,
    loanRate = 8.75,
    loanYears = 15,
    debtFreeYearsPathA = 7.5,
    interestSavedPathA = 1250000,
    finalNetWorthPathA = 8500000,
    finalNetWorthPathB = 10200000,
    crossoverYear = 6,
    finalDelta = 1700000,
    recommendedPath = 'Path B (Equity Compounding)',
    yearlyComparison = [],
  } = artifact;

  const chartData = useMemo(() => {
    return (yearlyComparison || []).map(row => ({
      name: `Yr ${row.year}`,
      year: row.year,
      'Path A (Prepay)': Math.round(row.netWorthA / 100000), // in ₹ Lakhs
      'Path B (Invest)': Math.round(row.netWorthB / 100000), // in ₹ Lakhs
      rawA: row.netWorthA,
      rawB: row.netWorthB,
      netDelta: row.netDelta,
    }));
  }, [yearlyComparison]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ─── Top KPI Cards ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
        {/* Inflection Point t* */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
          padding: '12px 14px',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Inflection Point (t*)
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b', marginTop: 4 }}>
            Year {crossoverYear}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>
            Equity overtakes debt savings
          </div>
        </div>

        {/* Path A Guaranteed Interest Saved */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
          padding: '12px 14px',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Risk-Free Interest Saved
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#818cf8', marginTop: 4 }}>
            ₹{(interestSavedPathA / 100000).toFixed(1)}L
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>
            Debt-free in {debtFreeYearsPathA} yrs
          </div>
        </div>

        {/* Final Net Worth Delta */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
          padding: '12px 14px',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Net Worth Delta
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#34d399', marginTop: 4 }}>
            +₹{(finalDelta / 100000).toFixed(1)}L
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>
            After 12.5% LTCG tax drag
          </div>
        </div>
      </div>

      {/* ─── Recommendation Banner ─── */}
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
          balance
        </span>
        <div style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.5 }}>
          <strong>Decision Strategy: </strong>
          {recommendedPath}. Up to Year {crossoverYear}, prepaying offers mathematically superior risk-adjusted certainty. Compounding equity takes exponential lead after Year {crossoverYear}.
        </div>
      </div>

      {/* ─── Recharts Interactive Trajectory Curve ─── */}
      <div style={{
        background: 'rgba(10, 10, 15, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: 8,
        padding: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
            Net Worth Trajectory Comparison (₹ in Lakhs)
          </span>
          <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
            Horizon: {loanYears} Years
          </span>
        </div>

        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" />
              <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={11} />
              <YAxis stroke="var(--text-tertiary)" fontSize={11} unit="L" />
              <Tooltip
                contentStyle={{
                  background: 'rgba(19, 18, 27, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(val, name) => [`₹${val} Lakhs`, name]}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
              <Line
                type="monotone"
                dataKey="Path A (Prepay)"
                stroke="#818cf8"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="Path B (Invest)"
                stroke="#34d399"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── Trajectory Data Table ─── */}
      <div style={{
        background: 'rgba(10, 10, 15, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', fontSize: 12, fontWeight: 600 }}>
          Year-by-Year Delta Breakdown
        </div>
        <div style={{ maxHeight: 200, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, textAlign: 'left' }}>
            <thead>
              <tr style={{ color: 'var(--text-tertiary)', borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <th style={{ padding: '6px 12px' }}>Year</th>
                <th style={{ padding: '6px 12px' }}>Path A (Prepay)</th>
                <th style={{ padding: '6px 12px' }}>Path B (Invest)</th>
                <th style={{ padding: '6px 12px' }}>Delta</th>
                <th style={{ padding: '6px 12px' }}>Advantage</th>
              </tr>
            </thead>
            <tbody>
              {yearlyComparison.map(row => (
                <tr key={row.year} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                  <td style={{ padding: '6px 12px', fontWeight: 600 }}>Yr {row.year}</td>
                  <td style={{ padding: '6px 12px' }}>₹{(row.netWorthA / 100000).toFixed(1)}L</td>
                  <td style={{ padding: '6px 12px' }}>₹{(row.netWorthB / 100000).toFixed(1)}L</td>
                  <td style={{ padding: '6px 12px', color: row.netDelta >= 0 ? '#34d399' : '#818cf8' }}>
                    {row.netDelta >= 0 ? '+' : ''}₹{(row.netDelta / 100000).toFixed(1)}L
                  </td>
                  <td style={{ padding: '6px 12px' }}>
                    <span style={{
                      padding: '2px 6px',
                      borderRadius: 4,
                      fontSize: 10,
                      background: row.winner.includes('Invest') ? 'rgba(52, 211, 153, 0.15)' : 'rgba(129, 140, 248, 0.15)',
                      color: row.winner.includes('Invest') ? '#34d399' : '#818cf8',
                    }}>
                      {row.winner}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
