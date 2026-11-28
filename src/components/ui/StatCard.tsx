import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Clock,
  FileCheck2,
  Users,
  Wallet,
} from 'lucide-react';
import { Card } from './card';

export type StatIconName = 'leads' | 'quotes' | 'revenue' | 'followups';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'warning' | 'neutral';
  iconName?: StatIconName;
  href?: string;
}

function renderIcon(name?: StatIconName) {
  const cls = 'h-4 w-4';
  switch (name) {
    case 'leads':
      return <Users className={cls} strokeWidth={1.8} />;
    case 'quotes':
      return <FileCheck2 className={cls} strokeWidth={1.8} />;
    case 'revenue':
      return <Wallet className={cls} strokeWidth={1.8} />;
    case 'followups':
      return <Clock className={cls} strokeWidth={1.8} />;
    default:
      return null;
  }
}

export function StatCard({
  title,
  value,
  subtitle,
  trend = 'neutral',
  iconName,
  href,
}: StatCardProps) {
  const iconStyles = {
    up: 'bg-teal-50 text-teal-700',
    warning: 'bg-amber-50 text-amber-700',
    neutral: 'bg-slate-100 text-slate-700',
  };

  const content = (
    <Card
      className={`border-0 p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] ${
        href
          ? 'group transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(15,23,42,0.07)] cursor-pointer'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700 truncate">{title}</p>
        {iconName && (
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconStyles[trend]}`}
          >
            {renderIcon(iconName)}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
          {value}
        </p>
        {subtitle && (
          <div className="flex min-w-0 items-center gap-1">
            <p className="text-xs text-slate-600 truncate">{subtitle}</p>
            {href && (
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-teal-700 shrink-0 transition" />
            )}
          </div>
        )}
      </div>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
