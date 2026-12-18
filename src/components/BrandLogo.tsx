import React, { useRef, useState } from 'react';

interface BrandLogoProps {
  logoUrl?: string;
  subtitle: string;
  collapsed?: boolean;
  onSecretTrigger: () => void;
}

export const DefaultLogoSvg: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect width="36" height="36" rx="8" fill="#284B55" />
    {/* Minimalist bottle / drop contour */}
    <path
      d="M15.2 8.5H20.8V11.2L23.4 14.6C23.8 15.1 24 15.8 24 16.5V25.5C24 26.6 23.1 27.5 22 27.5H14C12.9 27.5 12 26.6 12 25.5V16.5C12 15.8 12.2 15.1 12.6 14.6L15.2 11.2V8.5Z"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M14.5 8.5H21.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    {/* Terracotta diamond accent */}
    <path d="M18 17L20.6 20L18 23L15.4 20L18 17Z" fill="#B85C38" />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  subtitle,
  collapsed = false,
  onSecretTrigger,
}) => {
  const clickTimesRef = useRef<number[]>([]);
  const [imgError, setImgError] = useState(false);

  const handleClick = () => {
    const now = Date.now();
    const recent = clickTimesRef.current.filter((t) => now - t <= 2500);
    recent.push(now);
    clickTimesRef.current = recent;

    if (recent.length >= 5) {
      clickTimesRef.current = [];
      onSecretTrigger();
    }
  };

  const showCustomLogo = Boolean(logoUrl && logoUrl.trim().length > 0 && !imgError);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      className="flex items-center gap-2.5 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#284B55] rounded-lg"
      aria-label="ЕВРОПА"
    >
      {showCustomLogo ? (
        <img
          src={logoUrl}
          alt="Логотип ЕВРОПА"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-9 h-9 rounded-lg object-cover border border-[#E5E0D8] shrink-0 bg-white"
        />
      ) : (
        <DefaultLogoSvg size={36} />
      )}
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className="text-[15px] font-bold tracking-tight text-[#1C1917] whitespace-nowrap">
            ЕВРОПА
          </div>
          <div className="text-[11px] text-[#57534E] truncate">
            {subtitle || 'Алина Пряхина · B2B'}
          </div>
        </div>
      )}
    </div>
  );
};
