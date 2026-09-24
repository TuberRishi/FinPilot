'use client';

/**
 * Modern GoalIcon Component
 * 
 * Replaces raw Unicode emojis with precision Material Symbols Outlined icons
 * inside harmonious, tinted badge containers matching the FinPilot Stitch design theme.
 * 
 * Automatically maps existing/legacy emojis (e.g. ✈️, 🚗, 🏠, 🛡️, 🎓, etc.)
 * to their corresponding modern vector glyphs.
 */

export const ICON_MAP = {
  // ── Legacy emoji mappings ──
  '✈️': { icon: 'flight', label: 'Travel', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  '✈': { icon: 'flight', label: 'Travel', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  '🚗': { icon: 'directions_car', label: 'Vehicle', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)', border: 'rgba(62, 222, 178, 0.22)' },
  '🏠': { icon: 'home', label: 'Home', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)', border: 'rgba(196, 192, 255, 0.22)' },
  '🛡️': { icon: 'shield', label: 'Emergency', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.12)', border: 'rgba(96, 165, 250, 0.22)' },
  '🛡': { icon: 'shield', label: 'Emergency', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.12)', border: 'rgba(96, 165, 250, 0.22)' },
  '🎓': { icon: 'school', label: 'Education', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.12)', border: 'rgba(192, 132, 252, 0.22)' },
  '💍': { icon: 'diamond', label: 'Luxury', color: '#f472b6', bg: 'rgba(244, 114, 182, 0.12)', border: 'rgba(244, 114, 182, 0.22)' },
  '📱': { icon: 'devices', label: 'Tech', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.12)', border: 'rgba(56, 189, 248, 0.22)' },
  '🎯': { icon: 'track_changes', label: 'Milestone', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)', border: 'rgba(196, 192, 255, 0.22)' },
  '💰': { icon: 'savings', label: 'Savings', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)', border: 'rgba(62, 222, 178, 0.22)' },
  '🏖️': { icon: 'beach_access', label: 'Vacation', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  '🏖': { icon: 'beach_access', label: 'Vacation', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  '📈': { icon: 'trending_up', label: 'Wealth', color: '#34d399', bg: 'rgba(52, 211, 153, 0.12)', border: 'rgba(52, 211, 153, 0.22)' },
  '🏥': { icon: 'health_and_safety', label: 'Health', color: '#f87171', bg: 'rgba(248, 113, 113, 0.12)', border: 'rgba(248, 113, 113, 0.22)' },

  // ── Modern icon identifiers ──
  'flight': { icon: 'flight', label: 'Travel', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  'directions_car': { icon: 'directions_car', label: 'Vehicle', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)', border: 'rgba(62, 222, 178, 0.22)' },
  'home': { icon: 'home', label: 'Home', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)', border: 'rgba(196, 192, 255, 0.22)' },
  'savings': { icon: 'savings', label: 'Savings', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)', border: 'rgba(62, 222, 178, 0.22)' },
  'shield': { icon: 'shield', label: 'Emergency', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.12)', border: 'rgba(96, 165, 250, 0.22)' },
  'school': { icon: 'school', label: 'Education', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.12)', border: 'rgba(192, 132, 252, 0.22)' },
  'diamond': { icon: 'diamond', label: 'Luxury', color: '#f472b6', bg: 'rgba(244, 114, 182, 0.12)', border: 'rgba(244, 114, 182, 0.22)' },
  'devices': { icon: 'devices', label: 'Tech', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.12)', border: 'rgba(56, 189, 248, 0.22)' },
  'trending_up': { icon: 'trending_up', label: 'Wealth', color: '#34d399', bg: 'rgba(52, 211, 153, 0.12)', border: 'rgba(52, 211, 153, 0.22)' },
  'track_changes': { icon: 'track_changes', label: 'Milestone', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)', border: 'rgba(196, 192, 255, 0.22)' },
  'beach_access': { icon: 'beach_access', label: 'Vacation', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)', border: 'rgba(255, 183, 133, 0.22)' },
  'health_and_safety': { icon: 'health_and_safety', label: 'Health', color: '#f87171', bg: 'rgba(248, 113, 113, 0.12)', border: 'rgba(248, 113, 113, 0.22)' },
};

export const GOAL_ICON_OPTIONS = [
  { id: 'flight', icon: 'flight', label: 'Travel', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)' },
  { id: 'directions_car', icon: 'directions_car', label: 'Vehicle', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)' },
  { id: 'home', icon: 'home', label: 'Home', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)' },
  { id: 'savings', icon: 'savings', label: 'Savings', color: 'var(--secondary, #3edeb2)', bg: 'rgba(62, 222, 178, 0.12)' },
  { id: 'shield', icon: 'shield', label: 'Emergency', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.12)' },
  { id: 'school', icon: 'school', label: 'Education', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.12)' },
  { id: 'diamond', icon: 'diamond', label: 'Luxury', color: '#f472b6', bg: 'rgba(244, 114, 182, 0.12)' },
  { id: 'devices', icon: 'devices', label: 'Tech', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.12)' },
  { id: 'trending_up', icon: 'trending_up', label: 'Wealth', color: '#34d399', bg: 'rgba(52, 211, 153, 0.12)' },
  { id: 'track_changes', icon: 'track_changes', label: 'Milestone', color: 'var(--primary, #c4c0ff)', bg: 'rgba(196, 192, 255, 0.12)' },
  { id: 'beach_access', icon: 'beach_access', label: 'Vacation', color: 'var(--tertiary, #ffb785)', bg: 'rgba(255, 183, 133, 0.12)' },
  { id: 'health_and_safety', icon: 'health_and_safety', label: 'Health', color: '#f87171', bg: 'rgba(248, 113, 113, 0.12)' },
];

export function getGoalIconConfig(iconStr) {
  if (!iconStr) return ICON_MAP['track_changes'];
  return ICON_MAP[iconStr] || {
    icon: 'track_changes',
    label: 'Goal',
    color: 'var(--primary, #c4c0ff)',
    bg: 'rgba(196, 192, 255, 0.12)',
    border: 'rgba(196, 192, 255, 0.22)',
  };
}

export default function GoalIcon({ icon, size = 'md', className = '', style = {} }) {
  const config = getGoalIconConfig(icon);

  const sizeMap = {
    sm: { box: 28, iconSize: 15, radius: 6 },
    md: { box: 36, iconSize: 18, radius: 8 },
    lg: { box: 44, iconSize: 22, radius: 10 },
  };

  const dims = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`goal-icon-badge ${className}`}
      title={config.label}
      style={{
        width: dims.box,
        height: dims.box,
        borderRadius: dims.radius,
        background: config.bg,
        color: config.color,
        border: `1px solid ${config.border || 'rgba(255, 255, 255, 0.08)'}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
        ...style,
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: dims.iconSize, lineHeight: 1 }}>
        {config.icon}
      </span>
    </div>
  );
}
