export default function BrandLogo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="7" fill="#1D4ED8" />
      <rect x="7" y="8" width="18" height="3.2" rx="1.2" fill="#FFFFFF" />
      <rect x="7" y="14.4" width="12.5" height="3.2" rx="1.2" fill="#BFDBFE" />
      <rect x="7" y="20.8" width="8" height="3.2" rx="1.2" fill="#93C5FD" />
      <path
        d="M19.5 21.6L21.5 23.6L25.5 19.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
