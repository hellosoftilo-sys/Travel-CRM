'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Compass,
  ExternalLink,
  FileCheck2,
  Globe,
  Inbox,
  LayoutDashboard,
  MapPin,
  Plus,
  SearchCheck,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { DASHBOARD_NAV_ITEMS } from '@/lib/navItem.config';
import { StaffRole } from '@/types/api';
import { useNotifications } from '@/components/providers/NotificationsProvider';
import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';

export function NavIcon({ name, className }: { name: string; className?: string }) {
  const cls = cn('h-4 w-4 shrink-0', className);
  switch (name) {
    case 'LayoutDashboard':
      return <LayoutDashboard className={cls} strokeWidth={1.8} />;
    case 'Users':
      return <Users className={cls} strokeWidth={1.8} />;
    case 'Compass':
      return <Compass className={cls} strokeWidth={1.8} />;
    case 'Globe':
      return <Globe className={cls} strokeWidth={1.8} />;
    case 'MapPin':
      return <MapPin className={cls} strokeWidth={1.8} />;
    case 'FileCheck2':
      return <FileCheck2 className={cls} strokeWidth={1.8} />;
    case 'Inbox':
      return <Inbox className={cls} strokeWidth={1.8} />;
    case 'ShieldCheck':
      return <ShieldCheck className={cls} strokeWidth={1.8} />;
    case 'Settings':
      return <Settings className={cls} strokeWidth={1.8} />;
    case 'Activity':
      return <Activity className={cls} strokeWidth={1.8} />;
    case 'Wallet':
      return <Wallet className={cls} strokeWidth={1.8} />;
    default:
      return <UserCheck className={cls} strokeWidth={1.8} />;
  }
}

export function DashboardSidebar({ role }: { role: StaffRole }) {
  const pathname = usePathname();
  const { data: notifications } = useNotifications();
  const { counts } = notifications;
  const visibleItems = DASHBOARD_NAV_ITEMS.filter((item) =>
    item.roles.includes(role),
  );

  const groups = Array.from(
    new Set(visibleItems.map((i) => i.group || 'General')),
  );

  return (
    <aside className="z-20 hidden bg-[#062416] text-emerald-50 md:fixed md:inset-y-0 md:flex md:w-68 md:flex-col">
      <div className="flex min-h-16 items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
        <Logo href="/dashboard" variant="sidebar" size="sm" />
      </div>

      <div className="px-3.5 pt-4 pb-2">
        <Link
          href="/dashboard/leads/create"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9822B] px-3.5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#BF6F1E]"
        >
          <Plus className="h-4 w-4" />
          <span>New Customer Inquiry</span>
        </Link>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {groups.map((groupName) => {
          const groupItems = visibleItems.filter(
            (i) => (i.group || 'General') === groupName,
          );
          return (
            <div key={groupName} className="space-y-1">
              <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-wider text-emerald-200/85">
                {groupName}
              </p>
              {groupItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                const badgeCount =
                  item.href === '/dashboard/visa-immigration/inquiries'
                    ? counts.unreadWebInquiries
                    : item.href === '/dashboard/leads'
                      ? counts.overdueFollowUps + counts.newLeadsNeedingAction
                      : item.href === '/dashboard'
                        ? counts.totalUnread
                        : 0;

                const isWebBadge =
                  item.href === '/dashboard/visa-immigration/inquiries';

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.description}
                    className={cn(
                      'group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[#0D4A2D] font-semibold text-[#FDE6BD]'
                        : 'text-white/95 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          'h-4.5 w-4.5',
                          isActive
                            ? 'text-[#F59E0B]'
                            : 'text-emerald-200/90 group-hover:text-white',
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-xs font-bold leading-none tabular-nums',
                          isWebBadge
                            ? 'bg-[#D9822B] text-white'
                            : 'bg-white/20 text-[#FDE6BD]',
                        )}
                      >
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          href="/track-status"
          target="_blank"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-white/95 transition hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            <SearchCheck className="h-4 w-4 text-[#F59E0B]" />
            Public File Tracker
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-emerald-200/85" />
        </Link>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-white/95 transition hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-emerald-200/90" />
            Public Website
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-emerald-200/85" />
        </Link>
      </div>
    </aside>
  );
}
