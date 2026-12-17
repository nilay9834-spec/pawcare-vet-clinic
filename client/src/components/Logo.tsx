/** The PawCare mark: a coral paw with a heart on forest green. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#123D35" stroke="#F17F70" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="27" fill="none" stroke="#F17F70" strokeOpacity=".45" strokeWidth=".8" />
      <g fill="#F17F70">
        <ellipse cx="20.6" cy="29.4" rx="3.3" ry="4.4" transform="rotate(-24 20.6 29.4)" />
        <ellipse cx="27.6" cy="22.6" rx="3.5" ry="4.8" transform="rotate(-7 27.6 22.6)" />
        <ellipse cx="36.4" cy="22.6" rx="3.5" ry="4.8" transform="rotate(7 36.4 22.6)" />
        <ellipse cx="43.4" cy="29.4" rx="3.3" ry="4.4" transform="rotate(24 43.4 29.4)" />
        <path d="M32 48.2c-6.4 0-10.6-3.1-10.6-7 0-3.8 4.6-8 10.6-8s10.6 4.2 10.6 8c0 3.9-4.2 7-10.6 7z" />
      </g>
      <path d="M32 44.6c-3.1-2.2-4.9-3.7-4.9-5.5 0-1.5 1.1-2.5 2.5-2.5.9 0 1.8.5 2.4 1.5.6-1 1.5-1.5 2.4-1.5 1.4 0 2.5 1 2.5 2.5 0 1.8-1.8 3.3-4.9 5.5z" fill="#123D35" />
    </svg>
  );
}
