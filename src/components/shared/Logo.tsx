'use client';

import Image from 'next/image';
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
  const logoSrc = brand.logoUrl || '/logo.png';
  const isLocalAsset = logoSrc.startsWith('/');

  const boxSizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11 sm:h-12 sm:w-12',
    lg: 'h-16 w-16 sm:h-20 sm:w-20',
  }[size];

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  }[size];

  const isDarkSurface = inverted || variant === 'sidebar';

  return (
    <Link
      href={href}
      className={cn('flex items-center gap-2.5 sm:gap-3 group shrink-0', className)}
    >
      <span
        className={cn(
          'relative aspect-square shrink-0 overflow-hidden rounded-xl bg-white p-0.5 transition-transform duration-300 group-hover:scale-105',
          boxSizes,
          isDarkSurface
            ? 'shadow-sm ring-1 ring-white/25'
            : 'shadow-2xs ring-1 ring-[#0A3A23]/12',
        )}
      >
        {isLocalAsset ? (
          <Image
            src={logoSrc}
            alt={`${brand.agencyName} Logo`}
            width={160}
            height={160}
            priority
            className="h-full w-full object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoSrc}
            alt={`${brand.agencyName} Logo`}
            className="h-full w-full object-contain"
          />
        )}
      </span>

      <div className="flex flex-col">
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              'font-extrabold tracking-tight font-serif',
              titleSizes,
              isDarkSurface ? 'text-white' : 'text-[#0A3A23]',
            )}
          >
            Daily
          </span>
          <span
            className={cn(
              'font-extrabold text-[#D9822B] tracking-tight font-serif',
              titleSizes,
            )}
          >
            Fly
          </span>
        </div>
        <span
          className={cn(
            'text-[10px] sm:text-[11px] font-bold tracking-wider uppercase -mt-1',
            isDarkSurface ? 'text-slate-200/90' : 'text-[#0A3A23]/80',
          )}
        >
          Travel &amp; Tours
        </span>
        <span
          className={cn(
            'text-[9px] font-medium italic',
            showTagline ? 'block' : 'hidden sm:block',
            isDarkSurface ? 'text-[#F7D29E]' : 'text-[#D9822B]',
          )}
        >
          Explore the world with us
        </span>
      </div>
    </Link>
  );
}
