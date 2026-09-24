export default function FinPilotLogo({ size = 32, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      className={className}
    >
      <rect width="48" height="48" rx="10" fill="#6C63FF" />
      <path
        d="M14 24L22 16L34 28M22 32L34 20"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="20" r="3" fill="#2DD4A8" />
    </svg>
  );
}
