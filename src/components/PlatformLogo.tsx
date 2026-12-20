import React, { useState } from 'react';
import { cn } from '../utils/formatters';

interface PlatformLogoProps {
  name: string;
  logoUrl: string;
  brandColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlatformLogoProps['size']>, string> = {
  sm: 'h-8 w-8 rounded-lg p-1.5',
  md: 'h-11 w-11 rounded-xl p-2',
  lg: 'h-14 w-14 rounded-2xl p-2.5',
  xl: 'h-20 w-20 rounded-3xl p-4',
};

export const PlatformLogo: React.FC<PlatformLogoProps> = ({
  name,
  logoUrl,
  brandColor = '#8B5CF6',
  size = 'md',
  className,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-[#0b0d22] shadow-lg',
        SIZE_CLASSES[size],
        className,
      )}
      style={{
        boxShadow: `0 8px 24px -8px ${brandColor}55, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{ background: `radial-gradient(circle at 30% 20%, ${brandColor}, transparent 75%)` }}
      />
      {!imgFailed && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="relative z-10 h-full w-full object-contain"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span
          className="relative z-10 font-display text-sm font-extrabold tracking-tight"
          style={{ color: brandColor }}
        >
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
};
