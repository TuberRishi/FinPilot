import { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateGoalPlan, formatINR, formatINRFull } from '../data/calculators';
import { defaultProfile } from '../data/insights';
import GoalCard from '../components/GoalCard';
import { ArrowLeft, Target, TrendingUp, AlertCircle, CheckCircle2, Plus } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="label">Year {label}</div>
        <div className="value" style={{ color: 'hsl(170, 75%, 45%)' }}>Projected: {payload[0]?.value != null ? formatINR(payload[0].value) : '—'}</div>
      </div>
    );
  }
  return null;
};

export default function GoalPlanner() {
  const [selectedGoal, setSelectedGoal] = useState(null);
  const goals = defaultProfile.goals;

  if (selectedGoal) {
    return <GoalDetail goal={selectedGoal} onBack={() => setSelectedGoal(null)} />;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Financial Goals</h1>
        <p>Track your financial objectives, monitor progress, and get personalized recommendations.</p>
      </div>

      {/* Overview stats */}
      <div className="calc-summary" style={{ marginBottom: 24 }}>
        <div className="calc-summary-item">
          <div className="value text-gradient">{goals.length}</div>
          <div className="label">Active Goals</div>
        </div>
        <div className="calc-summary-item">
          <div className="value" style={{ color: 'var(--success)' }}>{goals.filter(g => g.progressPct >= 60).length}</div>
          <div className="label">On Track</div>
        </div>
        <div className="calc-summary-item">
          <div className="value" style={{ color: 'var(--warning)' }}>{goals.filter(g => g.progressPct < 40).length}</div>
          <div className="label">Need Attention</div>
        </div>
        <div className="calc-summary-item">
          <div className="value" style={{ color: 'var(--primary-light)' }}>
            ₹{goals.reduce((s, g) => s + (g.monthlyTarget || 0), 0).toLocaleString('en-IN')}
          </div>
          <div className="label">Total Monthly</div>
        </div>
      </div>

      {/* Goal Cards */}
      <div className="goals-grid">
        {goals.map(goal => (
          <GoalCard key={goal.id} goal={goal} onClick={() => setSelectedGoal(goal)} />
        ))}
      </div>
    </div>
  );
}

function GoalDetail({ goal, onBack }) {
  const yearsLeft = Math.max(1, parseInt(goal.deadline) - new Date().getFullYear());
  const result = useMemo(
    () => calculateGoalPlan(goal.target, yearsLeft, 12, goal.current),
    [goal, yearsLeft]
  );

  const feasColor = result.feasibility === 'Easy' ? 'var(--success)' : result.feasibility === 'Moderate' ? 'var(--warning)' : 'var(--danger)';

  return (
    <div>
      <button className="kb-back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Goals
      </button>

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: '2.5rem' }}>{goal.icon}</span>
        <div>
          <h1>{goal.name}</h1>
          <p>Target: {formatINRFull(goal.target)} by {goal.deadline}</p>
        </div>
      </div>

      <div className="calc-layout">
        {/* Left: Progress & Details */}
        <div className="calc-results">
          <div className="calc-summary">
            <div className="calc-summary-item">
              <div className="value text-gradient">{goal.progressPct}%</div>
              <div className="label">Progress</div>
            </div>
            <div className="calc-summary-item">
              <div className="value" style={{ color: 'var(--primary-light)' }}>{formatINR(goal.current)}</div>
              <div className="label">Saved So Far</div>
            </div>
            <div className="calc-summary-item">
              <div className="value" style={{ color: feasColor }}>{formatINR(result.monthlySIP)}</div>
              <div className="label">SIP Needed</div>
            </div>
            <div className="calc-summary-item">
              <div className="value" style={{ color: feasColor }}>{result.feasibility}</div>
              <div className="label">Feasibility</div>
            </div>
          </div>

          {/* Projection Chart */}
          <div className="chart-container">
            <h3>Goal Projection</h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={result.projectionData}>
                <defs>
                  <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(170, 75%, 45%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(170, 75%, 45%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsla(230, 15%, 20%, 0.5)" />
                <XAxis dataKey="year" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                <YAxis tickFormatter={v => formatINR(v)} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={goal.target} stroke="hsl(250, 80%, 60%)" strokeDasharray="5 5" label={{ value: 'Target', fill: 'hsl(250, 80%, 65%)', fontSize: 12 }} />
                <Area type="monotone" dataKey="projected" stroke="hsl(170, 75%, 45%)" fill="url(#colorProj)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Recommendations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ background: 'var(--gradient-card)' }}>
            <h3 className="heading-sm" style={{ marginBottom: 12, color: 'var(--accent)' }}>💡 Recommendations</h3>
            <div className="recommendations">
              <div className="recommendation-item">
                <div className="icon" style={{ background: 'hsla(170, 75%, 45%, 0.12)' }}>
                  <TrendingUp size={16} color="var(--accent)" />
                </div>
                <div>
                  <p><strong>Start a SIP of {formatINRFull(result.monthlySIP)}/month</strong></p>
                  <p>in a diversified equity mutual fund for this goal.</p>
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: 'pointer', fontSize: '0.82rem', color: 'var(--primary-light)' }}>Why?</summary>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: 4 }}>
                      • {yearsLeft}-year horizon supports equity allocation<br/>
                      • Current contribution is insufficient for target<br/>
                      • SIP provides rupee-cost averaging
                    </div>
                  </details>
                </div>
              </div>
              <div className="recommendation-item">
                <div className="icon" style={{ background: 'hsla(250, 80%, 60%, 0.12)' }}>
                  <Target size={16} color="var(--primary-light)" />
                </div>
                <div>
                  <p><strong>Apply 10% annual step-up</strong></p>
                  <p>to reach this goal 1-2 years early.</p>
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: 'pointer', fontSize: '0.82rem', color: 'var(--primary-light)' }}>Why?</summary>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: 4 }}>
                      • Income typically grows 8-15% annually<br/>
                      • Step-up dramatically accelerates compounding<br/>
                      • Can finish goal ahead of deadline
                    </div>
                  </details>
                </div>
              </div>
            </div>
          </div>

          {/* Assumptions */}
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: 12 }}>Assumptions</h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              <p>• Expected return: 12% CAGR (equity avg)</p>
              <p>• Inflation: 6% p.a. (not adjusted in target)</p>
              <p>• No withdrawals during period</p>
              <p>• Current savings invested at same rate</p>
            </div>
          </div>

          {/* Alternatives */}
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: 12 }}>Alternative Scenarios</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="dr-alt-item">
                <span className="dr-alt-scenario">Conservative (8%)</span>
                <span className="dr-alt-value">{formatINR(calculateGoalPlan(goal.target, yearsLeft, 8, goal.current).monthlySIP)}/mo</span>
              </div>
              <div className="dr-alt-item">
                <span className="dr-alt-scenario">Extended (+3 years)</span>
                <span className="dr-alt-value">{formatINR(calculateGoalPlan(goal.target, yearsLeft + 3, 12, goal.current).monthlySIP)}/mo</span>
              </div>
              <div className="dr-alt-item">
                <span className="dr-alt-scenario">Reduced target (80%)</span>
                <span className="dr-alt-value">{formatINR(calculateGoalPlan(goal.target * 0.8, yearsLeft, 12, goal.current).monthlySIP)}/mo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

