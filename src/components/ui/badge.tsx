import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const styles = {
    default: 'bg-[#1E1B4B] text-white border border-[#1E1B4B]',
    success: 'bg-[#EEF2FF] text-[#1E1B4B] border border-[#1E1B4B]/20',
    warning: 'bg-[#FFF7ED] text-[#B83B0A] border border-[#FDBA74]',
    danger: 'bg-rose-50/80 text-rose-700 border border-rose-200/80',
    info: 'bg-[#EEF2FF] text-[#1E1B4B] border border-[#1E1B4B]/20',
    neutral: 'bg-gray-100 text-gray-700 border border-gray-200/90',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight',
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
