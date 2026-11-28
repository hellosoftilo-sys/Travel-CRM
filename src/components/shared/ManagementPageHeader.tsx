import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ManagementPageHeaderProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  children?: React.ReactNode;
}

export function ManagementPageHeader({
  title,
  description,
  actionLabel,
  actionHref,
  children,
}: ManagementPageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/70 pb-3.5 mb-4">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm sm:text-base text-slate-700">{description}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {children}
        {actionLabel && actionHref && (
          <Link href={actionHref}>
            <Button variant="secondary" size="sm">
              {actionLabel}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
