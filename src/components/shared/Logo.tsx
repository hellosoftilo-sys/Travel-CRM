'use client';

import Link from 'next/link';
import { useBrand } from '@/components/providers/BrandProvider';
import { cn } from '@/lib/utils';

interface LogoProps {
  href?: string;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
  variant?: 'default' | 'sidebar';
}

export function Logo({
  href = '/',
  inverted = false,
  size = 'md',
  showTagline = false,
  className,
  variant = 'default',
}: LogoProps) {
  const brand = useBrand();

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  }[size];

  const isDarkSurface = inverted || variant === 'sidebar';

  return (
    <Link
      href={href}
      className={cn('flex items-center group shrink-0', className)}
    >
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              'font-extrabold tracking-tight font-serif',
              titleSizes,
              isDarkSurface ? 'text-white' : 'text-[#1E1B4B]',
            )}
          >
            {brand.logoPrimary.trim()}
          </span>
          {brand.logoAccent && (
            <span
              className={cn(
                'font-extrabold tracking-tight font-serif',
                titleSizes,
                isDarkSurface ? 'text-[#FDBA74]' : 'text-[#D9480F]',
              )}
            >
              {brand.logoAccent.trim()}
            </span>
          )}
        </div>
        {brand.logoSubtitle && (
          <span
            className={cn(
              'text-[10px] sm:text-[11px] font-bold tracking-wider uppercase -mt-1',
              isDarkSurface ? 'text-slate-200/90' : 'text-[#1E1B4B]/80',
            )}
          >
            {brand.logoSubtitle}
          </span>
        )}
        <span
          className={cn(
            'text-[9px] font-medium italic',
            showTagline ? 'block' : 'hidden sm:block',
            isDarkSurface ? 'text-[#FDBA74]' : 'text-[#D9480F]',
          )}
        >
          {brand.tagline}
        </span>
      </div>
    </Link>
  );
}
