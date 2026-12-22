import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  inverted = false,
}) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[17px]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={inverted ? '#FFFFFF' : '#1B6B3A'}
        />
        <path
          d="M32 49V25"
          stroke={inverted ? '#1B6B3A' : '#FFFFFF'}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M32 36C24.5 36 18.5 30.5 18.5 23.5C26 23.5 32 29 32 36Z"
          fill={inverted ? '#1B6B3A' : '#FFFFFF'}
        />
        <path
          d="M32 30C32 22.5 38 17 45.5 17C45.5 24.5 39.5 30 32 30Z"
          fill={inverted ? '#2E854E' : '#CBEAD6'}
        />
        <path
          d="M20 49H44"
          stroke={inverted ? '#1B6B3A' : '#FFFFFF'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-bold tracking-tight ${textSize} ${
          inverted ? 'text-white' : 'text-[#12261C]'
        }`}
      >
        Apna Kisan Store
      </span>
    </span>
  );
};
