import React, { useState } from 'react';

export const GENERATED_MEDIA = {
  heroPink: '/src/assets/images/hero_pink_fintech_1797399118318.jpg',
  heroSculptural: '/src/assets/images/hero_pink_sculptural_cards_1797399902013.jpg',
  aboutArchitecture: '/src/assets/images/about_pink_architecture_1797399116850.jpg',
  experienceLounge: '/src/assets/images/experience_lounge_pink_1797399903150.jpg',
  borrowerStory: '/src/assets/images/story_borrower_pink_1797399903257.jpg',
  personalLoan: '/src/assets/images/loan_personal_pink_1797399117646.jpg',
  homeLoan: '/src/assets/images/loan_home_pink_1797399117922.jpg',
  vehicleLoan: '/src/assets/images/loan_vehicle_pink_1797399118194.jpg',
  educationLoan: '/src/assets/images/loan_education_pink_1797399902412.jpg',
  businessLoan: '/src/assets/images/loan_business_pink_1797399902055.jpg',
  propertyLoan: '/src/assets/images/loan_property_pink_1797399902683.jpg',
  growthBlog: '/src/assets/images/blog_growth_pink_1797399117796.jpg',
  goldLoan: '/src/assets/images/loan_gold_3d_1797397461279.jpg',
  insightCredit: '/src/assets/images/hero_pink_sculptural_cards_1797399902013.jpg',
  insightHome: '/src/assets/images/loan_property_pink_1797399902683.jpg',
  insightBusiness: '/src/assets/images/loan_business_pink_1797399902055.jpg',
} as const;

export const LOAN_CATEGORY_IMAGE_MAP: Record<string, string> = {
  'personal-loan': GENERATED_MEDIA.personalLoan,
  'home-loan': GENERATED_MEDIA.homeLoan,
  'car-loan': GENERATED_MEDIA.vehicleLoan,
  'education-loan': GENERATED_MEDIA.educationLoan,
  'business-loan': GENERATED_MEDIA.businessLoan,
  'two-wheeler-loan': GENERATED_MEDIA.vehicleLoan,
  'gold-loan': GENERATED_MEDIA.goldLoan,
  'loan-against-property': GENERATED_MEDIA.propertyLoan,
};

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSlug?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = '1BANK Financial Visual',
  fallbackSlug = 'personal-loan',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#FCE7F3] via-[#FFF7FA] to-[#FBCFE8] dark:from-[#160711] dark:via-[#210B1A] dark:to-[#9D174D]/40 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <LoanCategoryIllustration slug={fallbackSlug} className="w-28 h-24" />
        <span className="mt-2 text-xs font-medium text-[#BE185D] dark:text-[#F9A8D4]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const LoanCategoryIllustration: React.FC<{ slug: string; className?: string }> = ({
  slug,
  className = 'w-20 h-16',
}) => {
  switch (slug) {
    case 'personal-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="pl_pink1" x1="12" y1="14" x2="104" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
            <linearGradient id="pl_pink2" x1="20" y1="26" x2="96" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect x="18" y="16" width="84" height="52" rx="12" fill="#FCE7F3" stroke="#F9A8D4" />
          <rect x="12" y="28" width="84" height="52" rx="12" fill="url(#pl_pink1)" />
          <rect x="22" y="42" width="22" height="14" rx="4" fill="#FFFFFF" fillOpacity="0.45" />
          <circle cx="88" cy="56" r="16" fill="#2A0D1E" stroke="url(#pl_pink2)" strokeWidth="2.5" />
          <path d="M83 50H93M83 55H92M85 50C88 50 90 52 90 54.5C90 57 88 58.5 84 58.5L91 64" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'home-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <rect x="16" y="74" width="88" height="8" rx="4" fill="#FBCFE8" />
          <path d="M24 44L60 16L96 44V74H24V44Z" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <path d="M16 47L60 13L104 47" stroke="#BE185D" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="34" y="47" width="22" height="27" rx="3" fill="#EC4899" />
          <rect x="64" y="45" width="20" height="16" rx="3" fill="#14B8A6" />
          <circle cx="86" cy="24" r="9" fill="#F472B6" fillOpacity="0.25" stroke="#BE185D" strokeWidth="1.5" />
        </svg>
      );
    case 'car-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <ellipse cx="60" cy="76" rx="46" ry="6" fill="#FBCFE8" />
          <path d="M22 58L32 38C35 32 41 29 48 29H74C81 29 87 33 90 39L100 56C103 58 104 62 102 66H18C16 62 18 59 22 58Z" fill="#EC4899" />
          <path d="M36 40H82L88 50H30L36 40Z" fill="#2A0D1E" />
          <rect x="24" y="55" width="14" height="4" rx="2" fill="#5EEAD4" />
          <rect x="84" y="55" width="14" height="4" rx="2" fill="#FCE7F3" />
          <circle cx="36" cy="67" r="9" fill="#2A0D1E" stroke="#F9A8D4" strokeWidth="3" />
          <circle cx="84" cy="67" r="9" fill="#2A0D1E" stroke="#F9A8D4" strokeWidth="3" />
          <circle cx="36" cy="67" r="3" fill="#5EEAD4" />
          <circle cx="84" cy="67" r="3" fill="#5EEAD4" />
        </svg>
      );
    case 'education-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="58" width="72" height="12" rx="4" fill="#FCE7F3" stroke="#EC4899" strokeWidth="1.5" />
          <rect x="28" y="46" width="64" height="12" rx="4" fill="#BE185D" />
          <path d="M60 16L100 32L60 48L20 32L60 16Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
          <path d="M94 35V52" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="94" cy="54" r="4" fill="#14B8A6" />
        </svg>
      );
    case 'business-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <rect x="20" y="74" width="80" height="6" rx="3" fill="#FBCFE8" />
          <rect x="24" y="48" width="16" height="26" rx="4" fill="#F9A8D4" />
          <rect x="46" y="34" width="16" height="40" rx="4" fill="#EC4899" />
          <rect x="68" y="20" width="16" height="54" rx="4" fill="#14B8A6" />
          <path d="M24 38L48 26L68 30L94 14" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 14H94V22" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'two-wheeler-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <ellipse cx="60" cy="77" rx="44" ry="5" fill="#FBCFE8" />
          <circle cx="32" cy="64" r="12" fill="#2A0D1E" stroke="#EC4899" strokeWidth="3.5" />
          <circle cx="88" cy="64" r="12" fill="#2A0D1E" stroke="#14B8A6" strokeWidth="3.5" />
          <path d="M32 64L52 44H74L88 64M52 44L44 28H54M72 44L78 28H68" stroke="#BE185D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 42H70L78 54H40L46 42Z" fill="#F472B6" />
          <circle cx="32" cy="64" r="4" fill="#FBCFE8" />
          <circle cx="88" cy="64" r="4" fill="#FBCFE8" />
        </svg>
      );
    case 'gold-loan':
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="gold_bar_pink" x1="20" y1="20" x2="100" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M18 68L28 48H62L72 68H18Z" fill="url(#gold_bar_pink)" />
          <path d="M48 68L58 48H92L102 68H48Z" fill="url(#gold_bar_pink)" stroke="#2A0D1E" strokeWidth="1.5" />
          <path d="M34 46L44 26H76L86 46H34Z" fill="url(#gold_bar_pink)" stroke="#2A0D1E" strokeWidth="1.5" />
          <circle cx="92" cy="30" r="11" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M88 30L91 33L97 27" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <rect x="18" y="74" width="84" height="6" rx="3" fill="#FBCFE8" />
          <rect x="26" y="24" width="38" height="50" rx="4" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <rect x="64" y="38" width="30" height="36" rx="4" fill="#BE185D" />
          <rect x="34" y="34" width="8" height="8" rx="1.5" fill="#EC4899" />
          <rect x="48" y="34" width="8" height="8" rx="1.5" fill="#EC4899" />
          <rect x="34" y="48" width="8" height="8" rx="1.5" fill="#14B8A6" />
          <rect x="48" y="48" width="8" height="8" rx="1.5" fill="#14B8A6" />
          <rect x="72" y="48" width="14" height="26" rx="2" fill="#2A0D1E" />
        </svg>
      );
  }
};

export const WhyChooseIllustration: React.FC<{ variant: 'compare' | 'rates' | 'fast' | 'security' }> = ({
  variant,
}) => {
  if (variant === 'compare') {
    return (
      <svg viewBox="0 0 88 72" fill="none" className="w-16 h-14" aria-hidden="true">
        <rect x="8" y="14" width="32" height="44" rx="8" fill="#FCE7F3" stroke="#EC4899" strokeWidth="1.5" />
        <rect x="48" y="10" width="32" height="48" rx="8" fill="#EC4899" fillOpacity="0.18" stroke="#BE185D" strokeWidth="1.5" />
        <path d="M16 28H32M16 36H26" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M56 24H72M56 32H68M56 42L62 47L72 37" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (variant === 'rates') {
    return (
      <svg viewBox="0 0 88 72" fill="none" className="w-16 h-14" aria-hidden="true">
        <rect x="10" y="12" width="68" height="48" rx="10" fill="#FCE7F3" stroke="#F9A8D4" />
        <path d="M20 46L34 34L48 40L68 22" stroke="#BE185D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="34" cy="34" r="4" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="68" cy="22" r="4" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }
  if (variant === 'fast') {
    return (
      <svg viewBox="0 0 88 72" fill="none" className="w-16 h-14" aria-hidden="true">
        <circle cx="44" cy="36" r="24" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
        <path d="M47 20L34 38H44L41 52L54 34H44L47 20Z" fill="#BE185D" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 72" fill="none" className="w-16 h-14" aria-hidden="true">
      <path d="M44 10L68 20V36C68 50 57.5 60.5 44 64C30.5 60.5 20 50 20 36V20L44 10Z" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
      <path d="M35 36L41 42L54 29" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const HowItWorksIllustration: React.FC<{ stepIndex: number }> = ({ stepIndex }) => {
  switch (stepIndex) {
    case 0:
      return (
        <svg viewBox="0 0 220 150" fill="none" className="w-full max-w-[220px] h-auto" aria-hidden="true">
          <rect x="20" y="20" width="180" height="110" rx="18" fill="#FFF7FA" stroke="#F9A8D4" strokeWidth="1.5" />
          <circle cx="62" cy="64" r="20" fill="#FBCFE8" stroke="#EC4899" strokeWidth="2" />
          <circle cx="62" cy="58" r="7" fill="#BE185D" />
          <path d="M49 77C52 70 72 70 75 77" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="98" y="48" width="80" height="10" rx="5" fill="#EC4899" />
          <rect x="98" y="66" width="60" height="8" rx="4" fill="#F9A8D4" />
          <rect x="98" y="82" width="44" height="8" rx="4" fill="#14B8A6" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 220 150" fill="none" className="w-full max-w-[220px] h-auto" aria-hidden="true">
          <rect x="24" y="18" width="172" height="114" rx="18" fill="#FFF7FA" stroke="#F9A8D4" strokeWidth="1.5" />
          <path d="M62 96A48 48 0 0 1 158 96" stroke="#FBCFE8" strokeWidth="12" strokeLinecap="round" />
          <path d="M62 96A48 48 0 0 1 144 62" stroke="#EC4899" strokeWidth="12" strokeLinecap="round" />
          <circle cx="110" cy="96" r="8" fill="#BE185D" />
          <path d="M110 96L136 68" stroke="#2A0D1E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 220 150" fill="none" className="w-full max-w-[220px] h-auto" aria-hidden="true">
          <rect x="20" y="28" width="82" height="96" rx="14" fill="#FFF7FA" stroke="#F9A8D4" />
          <rect x="118" y="18" width="82" height="106" rx="14" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <rect x="34" y="48" width="52" height="8" rx="4" fill="#F9A8D4" />
          <rect x="34" y="64" width="38" height="8" rx="4" fill="#FBCFE8" />
          <rect x="132" y="38" width="52" height="10" rx="5" fill="#BE185D" />
          <rect x="132" y="58" width="44" height="8" rx="4" fill="#F472B6" />
          <path d="M134 90L144 99L164 79" stroke="#14B8A6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 220 150" fill="none" className="w-full max-w-[220px] h-auto" aria-hidden="true">
          <rect x="24" y="22" width="172" height="106" rx="18" fill="#FFF7FA" stroke="#EC4899" strokeWidth="1.5" />
          <path d="M52 75H168" stroke="#FBCFE8" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 75H130" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" />
          <circle cx="52" cy="75" r="10" fill="#14B8A6" />
          <circle cx="92" cy="75" r="10" fill="#EC4899" />
          <circle cx="130" cy="75" r="10" fill="#BE185D" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="168" cy="75" r="10" fill="#FBCFE8" />
        </svg>
      );
  }
};

export const EmptyStateIllustration: React.FC<{
  kind?: 'applications' | 'documents' | 'notifications' | 'queue';
}> = ({ kind = 'applications' }) => (
  <svg viewBox="0 0 120 88" fill="none" className="w-28 h-20 mx-auto" aria-hidden="true">
    <rect x="18" y="14" width="84" height="60" rx="14" fill="#EC4899" fillOpacity="0.1" stroke="#F472B6" strokeOpacity="0.5" />
    {kind === 'documents' ? (
      <>
        <rect x="42" y="24" width="36" height="42" rx="6" fill="#EC4899" fillOpacity="0.18" stroke="#EC4899" />
        <path d="M50 38H70M50 48H64" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : kind === 'notifications' ? (
      <>
        <circle cx="60" cy="44" r="18" fill="#14B8A6" fillOpacity="0.18" stroke="#14B8A6" />
        <path d="M52 44L58 50L69 38" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <rect x="34" y="28" width="52" height="10" rx="5" fill="#EC4899" fillOpacity="0.35" />
        <rect x="34" y="44" width="38" height="8" rx="4" fill="#F9A8D4" fillOpacity="0.6" />
        <circle cx="82" cy="56" r="10" fill="#14B8A6" fillOpacity="0.25" stroke="#14B8A6" />
      </>
    )}
  </svg>
);

export const ProfileShieldIllustration: React.FC<{ pct: number }> = ({ pct }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = 28;
  const c = 2 * Math.PI * r;
  const dash = c - (clamped / 100) * c;
  return (
    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 72 72" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(236,72,153,0.18)" strokeWidth="6" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#EC4899"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dash}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span className="absolute font-mono-num text-sm font-bold text-[#2A0D1E] dark:text-white">
        {clamped}%
      </span>
    </div>
  );
};
