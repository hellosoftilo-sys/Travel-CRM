'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  FileCheck2,
  Inbox,
} from 'lucide-react';
import { useNotifications } from '@/components/providers/NotificationsProvider';

export function DashboardActionAlertsBanner() {
  const { data, isUpdating, markWebInquiriesRead } = useNotifications();
  const { counts } = data;

  const hasAlerts =
    counts.unreadWebInquiries > 0 ||
    counts.overdueFollowUps > 0 ||
    counts.pendingDraftQuotations > 0 ||
    counts.catalogAlerts > 0;

  if (!hasAlerts) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
        Needs Attention:
      </span>

      {counts.unreadWebInquiries > 0 && (
        <div className="inline-flex items-center gap-2 rounded-xl bg-[#FEF3E2] px-3 py-1.5 text-xs font-semibold text-[#9A5412]">
          <Link
            href="/dashboard/visa-immigration/inquiries"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Inbox className="h-3.5 w-3.5 text-[#D9822B]" />
            <span className="tabular-nums font-bold">{counts.unreadWebInquiries}</span>
            <span>Unread Web Inquiries</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
          <span className="text-[#D9822B]/50">·</span>
          <button
            type="button"
            onClick={() => void markWebInquiriesRead()}
            disabled={isUpdating}
            className="font-semibold text-slate-700 hover:text-slate-950 disabled:opacity-50"
          >
            Mark read
          </button>
        </div>
      )}

      {counts.overdueFollowUps > 0 && (
        <Link
          href="/dashboard/leads?stage=FOLLOW_UP"
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100/80"
        >
          <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
          <span className="tabular-nums font-bold">{counts.overdueFollowUps}</span>
          <span>Overdue Follow-Ups</span>
          {counts.dueTodayFollowUps > 0 && (
            <span className="text-rose-700">({counts.dueTodayFollowUps} today)</span>
          )}
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}

      {counts.pendingDraftQuotations > 0 && (
        <Link
          href="/dashboard/leads?stage=QUOTED"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf7f1] px-3 py-1.5 text-xs font-semibold text-[#0A3A23] transition hover:bg-[#dceee3]"
        >
          <FileCheck2 className="h-3.5 w-3.5 text-[#0A3A23]" />
          <span className="tabular-nums font-bold">{counts.pendingDraftQuotations}</span>
          <span>Draft Quotes</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}

      {counts.catalogAlerts > 0 && (
        <Link
          href="/dashboard/packages"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/80"
        >
          <Compass className="h-3.5 w-3.5 text-[#D9822B]" />
          <span className="tabular-nums font-bold">{counts.catalogAlerts}</span>
          <span>Catalog Alerts</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}
