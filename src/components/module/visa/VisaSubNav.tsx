'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, FileCheck2, Globe, Inbox, MapPin, Plus } from 'lucide-react';
import { useNotifications } from '@/components/providers/NotificationsProvider';
import { cn } from '@/lib/utils';

const VISA_TABS = [
  {
    label: 'Overview',
    href: '/dashboard/visa-immigration',
    exact: true,
    icon: Globe,
  },
  {
    label: 'Countries',
    href: '/dashboard/visa-immigration/countries',
    exact: false,
    icon: MapPin,
  },
  {
    label: 'Services & Rules',
    href: '/dashboard/visa-immigration/services',
    exact: false,
    icon: FileCheck2,
  },
  {
    label: 'Web Inquiries',
    href: '/dashboard/visa-immigration/inquiries',
    exact: false,
    icon: Inbox,
  },
];

export function VisaSubNav() {
  const pathname = usePathname();
  const { data: notifications } = useNotifications();
  const unreadWebInquiries = notifications.counts.unreadWebInquiries;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white p-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center gap-1">
        {VISA_TABS.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = tab.icon;
          const isInquiriesTab =
            tab.href === '/dashboard/visa-immigration/inquiries';

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-[#0A3A23] text-white font-semibold shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {isInquiriesTab && unreadWebInquiries > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-bold leading-none tabular-nums',
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-[#D9822B] text-white',
                  )}
                >
                  {unreadWebInquiries}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/dashboard/visa-immigration/countries/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200/80"
        >
          <Plus className="h-3.5 w-3.5" />
          Country
        </Link>
        <Link
          href="/dashboard/visa-immigration/services/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf7f1] px-3 py-2 text-sm font-semibold text-[#0A3A23] hover:bg-[#dceee3]"
        >
          <Plus className="h-3.5 w-3.5" />
          Visa Service
        </Link>
        <Link
          href="/visa-services"
          target="_blank"
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-stone-500 hover:text-teal-700"
        >
          <span>Public Portal</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

