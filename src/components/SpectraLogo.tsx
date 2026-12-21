interface SpectraLogoProps {
  size?: number;
  showText?: boolean;
}

export function SpectraLogo({ size = 32, showText = true }: SpectraLogoProps) {
  return (
    <span className="spectra-brand">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="spectra-isotipo"
      >
        <circle cx="18" cy="18" r="17" fill="var(--bg-pill-active)" />
        {/* 4 colored arcs representing the 4 active palette accents */}
        <path
          d="M18 7.5 A10.5 10.5 0 0 1 28.5 18"
          stroke="var(--accent-1)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M28.5 18 A10.5 10.5 0 0 1 18 28.5"
          stroke="var(--accent-2)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M18 28.5 A10.5 10.5 0 0 1 7.5 18"
          stroke="var(--accent-3)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M7.5 18 A10.5 10.5 0 0 1 18 7.5"
          stroke="var(--accent-4)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="2.7" fill="var(--fg-pill-active)" />
      </svg>
      {showText && <span className="spectra-brand-text">Spectra</span>}
    </span>
  );
}

export function ProfileAvatarSvg({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      style={{ borderRadius: '50%', flexShrink: 0 }}
    >
      <circle cx="20" cy="20" r="20" fill="#e8e2d9" />
      <path d="M8 38c1.5-7 6.5-10.5 12-10.5S30.5 31 32 38" fill="#2c3340" />
      <rect x="16.5" y="23.5" width="7" height="6" rx="3" fill="#d9a684" />
      <circle cx="20" cy="17.5" r="7.2" fill="#e8b896" />
      {/* Hair & beard */}
      <path
        d="M12.6 16.5c0-4.8 3.3-8.2 7.4-8.2 4.3 0 7.4 3.2 7.4 8.2-1.2-2.2-3.4-3.2-7.4-3.2-4 0-6.2 1-7.4 3.2Z"
        fill="#1e1e24"
      />
      <path
        d="M13.3 18.8c.7 4.2 3.4 6.7 6.7 6.7s6-2.5 6.7-6.7c-1.4 2.1-3.3 2.9-6.7 2.9-3.4 0-5.3-.8-6.7-2.9Z"
        fill="#23232a"
      />
      <circle cx="17.3" cy="17.3" r="1" fill="#18181b" />
      <circle cx="22.7" cy="17.3" r="1" fill="#18181b" />
      <path d="M18.3 21.1c.9.7 2.5.7 3.4 0" stroke="#e8b896" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
