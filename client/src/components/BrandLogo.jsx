const SIZE_MAP = {
  sm: { icon: 'w-8 h-8', text: 'text-base', sub: 'text-[9px]' },
  md: { icon: 'w-9 h-9', text: 'text-lg', sub: 'text-[10px]' },
  lg: { icon: 'w-11 h-11', text: 'text-2xl', sub: 'text-[10px]' },
};

const BrandLogo = ({ size = 'md', subtitle = '', hideTextOnMobile = false }) => {
  const s = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${s.icon} shrink-0 drop-shadow-[0_2px_10px_rgba(6,182,212,0.22)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rc-arc-grad" x1="16" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="rc-bolt-grad" x1="26" y1="16" x2="42" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <line x1="8" y1="22" x2="18" y2="22" stroke="#06B6D4" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="4" y1="32" x2="15" y2="32" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="9" y1="42" x2="18" y2="42" stroke="#06B6D4" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 33 10 A 22 22 0 1 1 16 47" stroke="url(#rc-arc-grad)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="33" cy="10" r="3.5" fill="#2563EB" />
        <circle cx="16" cy="47" r="3.5" fill="#06B6D4" />
        <path d="M36 16 L24 34 H33 L29 48 L43 29 H34 L36 16 Z" fill="url(#rc-bolt-grad)" />
      </svg>

      <div className={hideTextOnMobile ? 'hidden sm:block' : 'block'}>
        <span className={`font-display tracking-tight leading-none ${s.text}`}>
          <strong className="font-bold text-[#0B132B]">Rapid</strong>
          <span className="font-semibold text-[#0284C7]">Connect</span>
        </span>
        {subtitle && (
          <span className={`block uppercase tracking-[0.18em] text-slate-500 mt-0.5 font-semibold ${s.sub}`}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
