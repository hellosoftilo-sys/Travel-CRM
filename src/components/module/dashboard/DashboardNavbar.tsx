'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, Globe, Menu, Plus, Search, SearchCheck, X } from 'lucide-react';
import { StaffUser } from '@/types/api';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LogoutBtn } from '@/components/shared/LogoutBtn';
import { DASHBOARD_NAV_ITEMS } from '@/lib/navItem.config';
import { NavIcon } from './DashboardSidebar';
import { NotificationBell } from './NotificationBell';
import { useNotifications } from '@/components/providers/NotificationsProvider';
import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';

export function DashboardNavbar({ user }: { user: StaffUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const { data: notifications } = useNotifications();
  const { counts } = notifications;

  const visibleItems = DASHBOARD_NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  const activeItem =
    visibleItems.find((i) => i.href === pathname) ||
    visibleItems
      .filter((i) => i.href !== '/dashboard' && pathname.startsWith(i.href))
      .sort((a, b) => b.href.length - a.href.length)[0] ||
    visibleItems[0];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (!q) return;
    setMobileOpen(false);
    router.push(`/dashboard/leads?search=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <header className="dashboard-main sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-3 backdrop-blur sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600">
            <Link
              href="/dashboard"
              className="hidden font-medium text-slate-700 hover:text-[#1E1B4B] sm:inline"
            >
              Workspace
            </Link>
            {activeItem && activeItem.href !== '/dashboard' ? (
              <>
                <span className="hidden text-slate-500 sm:inline">/</span>
                <Link
                  href={activeItem.href}
                  className="truncate font-semibold text-[#1E1B4B] hover:text-[#D9480F]"
                >
                  {activeItem.title}
                </Link>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="truncate font-semibold text-[#1E1B4B] sm:hidden"
              >
                Overview
              </Link>
            )}
          </div>
        </div>

        <form
          onSubmit={handleQuickSearch}
          className="hidden w-full max-w-sm items-center lg:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search name, phone, #code..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/90 pr-14 pl-9 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#1E1B4B] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute top-1 right-1.5 bottom-1 rounded-lg px-2.5 text-xs font-bold text-[#1E1B4B] hover:bg-[#EEF2FF]"
            >
              Find
            </button>
          </div>
        </form>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <NotificationBell />
          <Link
            href="/my-profile"
            className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200/90 bg-slate-50/80 p-1.5 transition hover:bg-slate-100 sm:px-3 sm:py-1.5"
            title={`${user.name} (${user.email})`}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E1B4B] text-xs font-bold text-white">
              {(user.name || 'S').charAt(0).toUpperCase()}
            </div>
            <span className="hidden max-w-[130px] truncate text-sm font-semibold text-slate-900 sm:inline">
              {user.name}
            </span>
            <span className="hidden md:inline-flex">
              <StatusBadge status={user.role} />
            </span>
          </Link>
          <div className="shrink-0">
            <LogoutBtn compactOnMobile />
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#110E33]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-76 max-w-[88vw] flex-col bg-[#110E33] text-indigo-50 shadow-xl">
            <div className="flex min-h-16 items-center justify-between border-b border-white/10 px-4 py-2.5">
              <Logo href="/dashboard" variant="sidebar" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-indigo-100 hover:bg-white/10"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Mobile Quick Search & Primary CTA */}
            <div className="space-y-2.5 border-b border-white/10 p-3">
              <form onSubmit={handleQuickSearch} className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-indigo-200/80" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search lead, phone, #code..."
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/10 pr-14 pl-9 text-sm text-white placeholder:text-indigo-200/70 focus:border-[#FDBA74] focus:bg-white/15 focus:outline-none"
                />
                <button
                  type="submit"
                  className="absolute top-1 right-1 bottom-1 rounded-lg px-2.5 text-xs font-bold text-[#FDBA74] hover:bg-white/10"
                >
                  Go
                </button>
              </form>

              <Link
                href="/dashboard/leads/create"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D9480F] px-3 py-2.5 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>New Customer Inquiry</span>
              </Link>
            </div>

            <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
              {visibleItems.map((item) => {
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
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-[#272462] font-semibold text-[#FED7AA]'
                        : 'text-white/95 hover:bg-white/10',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <NavIcon
                        name={item.icon}
                        className={isActive ? 'text-[#FB923C]' : 'text-indigo-200/90'}
                      />
                      <span className="truncate">{item.title}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span className="shrink-0 rounded-full bg-[#D9480F] px-2 py-0.5 text-xs font-bold leading-none text-white tabular-nums">
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1.5 border-t border-white/10 p-3">
              <Link
                href="/track-status"
                target="_blank"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-white/95 hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <SearchCheck className="h-4 w-4 text-[#FB923C]" />
                  Public File Tracker
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-indigo-200/85" />
              </Link>
              <Link
                href="/"
                target="_blank"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-white/95 hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-indigo-200/90" />
                  Public Website
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-indigo-200/85" />
              </Link>

              <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-[11px] text-indigo-200/80">
                    {user.role}
                  </p>
                </div>
                <LogoutBtn className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
