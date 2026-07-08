import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  Target,
  PieChart,
  Heart,
  Compass,
  ArrowRight,
  ChevronRight,
  Zap,
  Shield,
  BarChart3,
  Brain,
  FileText,
} from 'lucide-react';

const features = [
  {
    icon: Compass,
    title: 'Financial Workspace',
    desc: 'Describe any financial goal in plain language. The platform selects the right workflow, runs financial engines, and produces a Decision Report.',
    color: 'hsla(250, 80%, 60%, 0.15)',
    iconColor: 'hsl(250, 80%, 65%)',
  },
  {
    icon: Target,
    title: 'Goal-Based Planning',
    desc: 'Set goals like "Buy a house" or "Retire at 50" — FinPilot calculates the path, probability, and monthly investment needed.',
    color: 'hsla(340, 75%, 55%, 0.15)',
    iconColor: 'hsl(340, 75%, 55%)',
  },
  {
    icon: PieChart,
    title: 'Portfolio Intelligence',
    desc: 'Analyze diversification, detect concentration risk, and get explainable recommendations with "Why?" behind every suggestion.',
    color: 'hsla(200, 80%, 50%, 0.15)',
    iconColor: 'hsl(200, 80%, 55%)',
  },
  {
    icon: Heart,
    title: 'Financial Wellness',
    desc: 'Get a 0-100 wellness score across savings, debt, emergency fund, investments, and insurance — with action plans.',
    color: 'hsla(0, 75%, 55%, 0.15)',
    iconColor: 'hsl(0, 75%, 60%)',
  },
  {
    icon: FileText,
    title: 'Decision Reports',
    desc: 'Every workflow produces a structured report: summary, calculations, recommendations, assumptions, and alternatives.',
    color: 'hsla(170, 75%, 45%, 0.15)',
    iconColor: 'hsl(170, 75%, 50%)',
  },
  {
    icon: Zap,
    title: 'Proactive AI Insights',
    desc: 'The platform evaluates your financial state and surfaces insights — like "increase SIP" or "emergency fund is low" — before you ask.',
    color: 'hsla(40, 95%, 55%, 0.15)',
    iconColor: 'hsl(40, 95%, 55%)',
  },
];

const steps = [
  { num: '1', title: 'Describe Your Goal', desc: 'Type any financial goal — "I want to buy a house" or "What will ₹5,000 SIP become?"' },
  { num: '2', title: 'Workflow Selection', desc: 'The engine detects your intent and selects the right financial workflow automatically.' },
  { num: '3', title: 'Financial Engines Execute', desc: 'SIP, EMI, Goal Planner, Risk, and Portfolio engines run behind the scenes.' },
  { num: '4', title: 'Decision Report', desc: 'Receive a structured report with recommendations, "Why?" reasoning, and next steps.' },
];

const stats = [
  { number: '6', label: 'Workflow Types' },
  { number: '10+', label: 'Financial Engines' },
  { number: '100%', label: 'Explainable' },
  { number: '0', label: 'Black Boxes' },
];

export default function Landing() {
  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <Link to="/" className="landing-nav-brand">
          <div className="icon"><Sparkles size={18} color="white" /></div>
          FinPilot AI
        </Link>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#why">Why FinPilot</a>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            Launch Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-hero-badge">
            <Brain size={14} />
            Financial Decision Intelligence Platform
          </div>
          <h1 className="heading-xl">
            Your Financial <span className="text-gradient">Operating System</span>
          </h1>
          <p>
            Don't open five different apps. Describe your financial goal — FinPilot selects the right workflow, runs deterministic calculations, and delivers a structured Decision Report with full transparency.
          </p>
          <div className="landing-hero-buttons">
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Open Workspace <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard/workspace" className="btn btn-secondary btn-lg">
              Try a Workflow <Compass size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container">
        <div className="stats-bar">
          {stats.map((stat, i) => (
            <div key={i} className="stat-item">
              <div className="number">{stat.number}</div>
              <div className="label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="landing-section container">
        <div className="landing-section-title">
          <h2 className="heading-lg">The <span className="text-gradient">Universal Workflow</span></h2>
          <p>Every interaction follows the same intelligent pipeline — no chatbot randomness.</p>
        </div>
        <div className="how-it-works">
          {steps.map((step, i) => (
            <div key={i} className="how-step">
              <div className="how-step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="landing-section container">
        <div className="landing-section-title">
          <h2 className="heading-lg">Platform <span className="text-gradient">Capabilities</span></h2>
          <p>Workflows, not features. Decisions, not information. Transparency, not black boxes.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature, i) => (
            <div key={i} className="feature-card">
              <div
                className="feature-card-icon"
                style={{ background: feature.color }}
              >
                <feature.icon size={24} color={feature.iconColor} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Differentiators */}
      <section id="why" className="landing-section container">
        <div className="landing-section-title">
          <h2 className="heading-lg">Why <span className="text-gradient">FinPilot AI</span>?</h2>
          <p>Not a chatbot. Not a calculator website. A Financial Decision Intelligence Platform.</p>
        </div>
        <div className="how-it-works" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="how-step">
            <div className="how-step-num" style={{ background: 'linear-gradient(135deg, hsl(250,80%,55%), hsl(280,70%,55%))' }}>
              <Brain size={22} />
            </div>
            <h3>Workflow-Driven</h3>
            <p>Users describe goals. The platform orchestrates tools. No one picks calculators.</p>
          </div>
          <div className="how-step">
            <div className="how-step-num" style={{ background: 'linear-gradient(135deg, hsl(170,75%,45%), hsl(145,65%,45%))' }}>
              <Shield size={22} />
            </div>
            <h3>AI Explains, Not Decides</h3>
            <p>Calculations are deterministic. The LLM only communicates results — it never guesses.</p>
          </div>
          <div className="how-step">
            <div className="how-step-num" style={{ background: 'linear-gradient(135deg, hsl(40,95%,55%), hsl(30,90%,55%))' }}>
              <BarChart3 size={22} />
            </div>
            <h3>Full Transparency</h3>
            <p>Every recommendation has "Why?", every calculation shows assumptions, every report is auditable.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-section container text-center">
        <h2 className="heading-lg" style={{ marginBottom: '16px' }}>
          Ready for Smarter <span className="text-gradient">Financial Decisions</span>?
        </h2>
        <p className="text-secondary" style={{ marginBottom: '32px', maxWidth: '540px', margin: '0 auto 32px' }}>
          Open the Workspace, describe your goal, and receive a structured decision report — with full transparency on how every recommendation was made.
        </p>
        <Link to="/dashboard/workspace" className="btn btn-primary btn-lg">
          Open Workspace <ChevronRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer container">
        <p>© 2025 FinPilot AI — Financial Decision Intelligence Platform</p>
        <p style={{ marginTop: '8px', fontSize: '0.75rem' }}>
          Built for educational & demonstration purposes. Not a registered financial advisor.
        </p>
      </footer>
    </div>
  );
}
