export default function GaugeChart({ score, size = 200, status = 'good' }) {
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI; // Half circle
  const progress = (score / 100) * circumference;

  const colorMap = {
    good: 'url(#gaugeGradientGood)',
    warning: 'url(#gaugeGradientWarning)',
    danger: 'url(#gaugeGradientDanger)',
  };

  return (
    <div className="gauge-wrapper">
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
        <defs>
          <linearGradient id="gaugeGradientGood" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(250, 80%, 60%)" />
            <stop offset="100%" stopColor="hsl(170, 75%, 45%)" />
          </linearGradient>
          <linearGradient id="gaugeGradientWarning" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(40, 95%, 55%)" />
            <stop offset="100%" stopColor="hsl(30, 90%, 55%)" />
          </linearGradient>
          <linearGradient id="gaugeGradientDanger" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(0, 75%, 55%)" />
            <stop offset="100%" stopColor="hsl(350, 80%, 55%)" />
          </linearGradient>
          <filter id="gaugeShadow">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="hsl(250, 80%, 60%)" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="hsl(230, 18%, 16%)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={colorMap[status]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference - progress}
          filter="url(#gaugeShadow)"
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
    </div>
  );
}
