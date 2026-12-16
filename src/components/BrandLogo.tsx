import React from 'react';

export const BrandLogo: React.FC<{ light?: boolean; size?: 'sm' | 'md' }> = ({
  light = false,
  size = 'md',
}) => {
  const iconDim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} drop-shadow-[0_4px_10px_rgba(219,39,119,0.35)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="onebank_pink_bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="55%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#BE185D" />
          </linearGradient>
          <linearGradient id="onebank_pink_stroke" x1="12" y1="10" x2="28" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FCE7F3" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#onebank_pink_bg)" />
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11.25" stroke="#FBCFE8" strokeOpacity="0.65" strokeWidth="1.5" />
        <path
          d="M14.5 14.5L21 10.5V29.5"
          stroke="url(#onebank_pink_stroke)"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 29.5H26.5"
          stroke="#FBCFE8"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="28" cy="13" r="3" fill="#5EEAD4" />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight ${
          size === 'sm' ? 'text-lg' : 'text-xl'
        } ${light ? 'text-white' : 'text-[#2A0D1E] dark:text-white'}`}
      >
        1BANK
      </span>
    </span>
  );
};
