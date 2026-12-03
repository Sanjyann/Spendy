import React from 'react';

export function SpendyLogoMark({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#079B68" />
      <rect
        x="7"
        y="9.5"
        width="22"
        height="17"
        rx="3.5"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <path
        d="M22.5 18H29"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="18" r="1.25" fill="#FFFFFF" />
      <path
        d="M17.2 13.8C15.2 13.8 13.8 14.8 13.8 16.1C13.8 17.5 15.2 18 16.9 18.4C18.6 18.8 19.7 19.4 19.7 20.8C19.7 22.1 18.2 23.1 16.2 23.1C14.7 23.1 13.5 22.5 12.9 21.7"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SpendyLogo({
  variant = 'wordmark',
  showTagline = false,
  className = '',
}) {
  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
        <SpendyLogoMark size={30} />
        <span className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
          Spendy
        </span>
      </div>
    );
  }

  if (variant === 'mark') {
    return <SpendyLogoMark size={32} className={className} />;
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <SpendyLogoMark size={36} />
      <div className="flex flex-col">
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-none whitespace-nowrap">
          Spendy
        </span>
        {showTagline && (
          <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Personal Finance, Simplified.
          </span>
        )}
      </div>
    </div>
  );
}

export default SpendyLogo;
