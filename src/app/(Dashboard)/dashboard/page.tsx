import Link from 'next/link';
import { requireStaffSession } from '@/services/auth/getMe';
import { getDashboardSummary } from '@/services/dashboard/dashboard.service';
import { getLeads } from '@/services/leads/leads.service';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { SECTOR_CATALOG } from '@/config/brand.config';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LeadStage } from '@/types/api';

export const instant = false;

const ORDERED_STAGES: ReadonlyArray<{
  key: LeadStage;
  label: string;
}> = [
  { key: 'NEW', label: 'New Inquiries' },
  { key: 'QUALIFIED', label: 'Qualified Files' },
  { key: 'QUOTED', label: 'Quotation Sent' },
  { key: 'FOLLOW_UP', label: 'In Follow-Up' },
  { key: 'WON', label: 'Won / Confirmed' },
  { key: 'LOST', label: 'Closed / Lost' },
];

export default async function DashboardOverviewPage() {
  const [, summary, recentLeadsRes] = await Promise.all([
    requireStaffSession(),
    getDashboardSummary(),
    getLeads({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
  ]);

  const totalLeads = summary?.leads?.total ?? 0;
  const byStage: Partial<Record<LeadStage, number>> = summary?.leads?.byStage || {};
  const upcomingTasks = summary?.followUps?.upcomingTasks || [];
  const recentLeads = recentLeadsRes?.data || [];

  return (
    <div className="space-y-4 sm:space-y-5">
      <ManagementPageHeader
        title="Operations Overview"
        actionLabel="+ Record New Inquiry"
        actionHref="/dashboard/leads/create"
      >
        <Link href="/dashboard/leads">
          <Button variant="outline" size="sm">All Leads →</Button>
        </Link>
      </ManagementPageHeader>

      {/* Top KPI Cards (Compact & Minimal) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Customer Files"
          value={totalLeads}
          subtitle={`New ${byStage.NEW || 0} · Qual ${byStage.QUALIFIED || 0}`}
          trend="neutral"
          iconName="leads"
          href="/dashboard/leads"
        />
        <StatCard
          title="Approved Quotations"
          value={summary?.quotations?.approved ?? 0}
          subtitle={`${summary?.quotations?.draft ?? 0} drafts`}
          trend="up"
          iconName="quotes"
          href="/dashboard/leads?stage=QUOTED"
        />
        <StatCard
          title="Collected Cash Revenue"
          value={formatCurrency(
            summary?.finances?.totalCollected ??
              summary?.quotations?.wonRevenue ??
              '0',
          )}
          subtitle={`${formatCurrency(summary?.finances?.totalDue ?? 0)} due`}
          trend="up"
          iconName="revenue"
          href="/dashboard/finances"
        />
        <StatCard
          title="Pending Follow-Ups"
          value={summary?.followUps?.openCount ?? 0}
          subtitle={`${summary?.followUps?.overdueCount ?? 0} overdue`}
          trend={(summary?.followUps?.overdueCount ?? 0) > 0 ? 'warning' : 'neutral'}
          iconName="followups"
          href="/dashboard/leads?stage=FOLLOW_UP"
        />
      </div>

      {/* Interactive Stage Pipeline & Upcoming Follow-ups */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="border-0 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-7">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2.5">
            <CardTitle className="text-base">Lead Pipeline</CardTitle>
            <Link href="/dashboard/leads">
              <Button variant="ghost" size="sm">
                All Files ({totalLeads}) →
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {ORDERED_STAGES.map((st) => {
                const count = Number(byStage[st.key] ?? 0);
                const pct =
                  totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
                return (
                  <Link
                    key={st.key}
                    href={`/dashboard/leads?stage=${st.key}`}
                    className="group flex flex-col justify-between rounded-xl bg-slate-50/90 p-3 transition hover:bg-[#EEF2FF]/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={st.key} />
                      <span className="text-xs font-medium text-slate-600 group-hover:text-[#1E1B4B] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-2">
                      <p className="text-lg font-bold leading-none text-slate-900 tabular-nums">
                        {count}
                      </p>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className="h-full rounded-full bg-[#1E1B4B] transition-all"
                          style={{ width: `${Math.max(count > 0 ? 10 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-5">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2.5">
            <CardTitle className="text-base">Upcoming Follow-Ups</CardTitle>
            <Link href="/dashboard/leads">
              <Button variant="ghost" size="sm">
                Manage →
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2">
              {upcomingTasks.map((task) => {
                const isOverdue = Boolean(task.isOverdue);
                return (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition ${
                      isOverdue
                        ? 'bg-rose-50/75 hover:bg-rose-50'
                        : 'bg-slate-50/90 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900 truncate">
                          {task.lead?.customerName || 'Customer Inquiry'}
                        </p>
                        {isOverdue && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {task.note ? `${task.note} · ` : ''}Due{' '}
                        <strong className={isOverdue ? 'text-rose-700' : 'text-slate-800'}>
                          {formatDate(task.dueAt)}
                        </strong>{' '}
                        · {task.assignedTo?.name || 'Staff'}
                      </p>
                    </div>
                    {task.lead?.id && (
                      <Link href={`/dashboard/leads/${task.lead.id}`}>
                        <Button variant="outline" size="sm">
                          Open
                        </Button>
                      </Link>
                    )}
                  </div>
                );
              })}
              {upcomingTasks.length === 0 && (
                <div className="rounded-xl bg-slate-50/80 py-6 px-4 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    No pending follow-up reminders.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Customer Files */}
      <Card className="overflow-hidden border-0 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2.5">
          <CardTitle className="text-base">Recent Customer Files</CardTitle>
          <Link href="/dashboard/leads">
            <Button variant="ghost" size="sm">
              View All →
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-slate-100 md:hidden">
            {recentLeads.map((lead) => {
              const cat = lead.category ?? 'TOUR';
              const sectorMeta = SECTOR_CATALOG[cat] ?? SECTOR_CATALOG.TOUR;
              const milestones = lead.milestoneChecklist || [];
              const doneMilestones = milestones.filter(
                (m) => m.status === 'DONE',
              ).length;
              const docs = lead.documentChecklist || [];
              const verifiedDocs = docs.filter(
                (d) => d.status === 'VERIFIED' || d.status === 'RECEIVED',
              ).length;

              return (
                <div key={lead.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/leads/${lead.id}`}
                        className="block truncate font-semibold text-slate-900 hover:text-[#1E1B4B]"
                      >
                        {lead.customerName}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {lead.customerPhone || lead.customerEmail || 'No contact'}
                      </p>
                    </div>
                    <StatusBadge status={lead.stage} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${sectorMeta.badgeColor}`}
                    >
                      {sectorMeta.shortLabel}
                    </span>
                    <span className="text-slate-700">
                      {lead.destination || 'TBD'}
                    </span>
                    {lead.trackingCode && (
                      <Link
                        href={`/track-status?code=${lead.trackingCode}`}
                        target="_blank"
                        className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono font-medium text-slate-700"
                      >
                        #{lead.trackingCode}
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-600">
                    <span>
                      Steps <strong className="text-slate-900">{doneMilestones}</strong>/{milestones.length} · Docs <strong className="text-slate-900">{verifiedDocs}</strong>/{docs.length}
                    </span>
                    <Link href={`/dashboard/leads/${lead.id}`}>
                      <Button variant="outline" size="sm">
                        Open →
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
            {recentLeads.length === 0 && (
              <div className="py-6 text-center text-sm text-slate-600">
                No customer files recorded yet.
              </div>
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="py-2.5 pl-4 pr-3">Applicant & Code</th>
                  <th className="py-2.5 px-3">Sector & Destination</th>
                  <th className="py-2.5 px-3">Progress</th>
                  <th className="py-2.5 px-3">Stage</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentLeads.map((lead) => {
                  const cat = lead.category ?? 'TOUR';
                  const sectorMeta = SECTOR_CATALOG[cat] ?? SECTOR_CATALOG.TOUR;
                  const milestones = lead.milestoneChecklist || [];
                  const doneMilestones = milestones.filter(
                    (m) => m.status === 'DONE',
                  ).length;
                  const docs = lead.documentChecklist || [];
                  const verifiedDocs = docs.filter(
                    (d) => d.status === 'VERIFIED' || d.status === 'RECEIVED',
                  ).length;

                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 pl-4 pr-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/dashboard/leads/${lead.id}`}
                            className="font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {lead.customerName}
                          </Link>
                          {lead.trackingCode && (
                            <Link
                              href={`/track-status?code=${lead.trackingCode}`}
                              target="_blank"
                              className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-700 hover:text-[#1E1B4B]"
                            >
                              #{lead.trackingCode}
                            </Link>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {lead.customerPhone || lead.customerEmail || 'No contact'}
                        </p>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${sectorMeta.badgeColor}`}
                        >
                          {sectorMeta.shortLabel}
                        </span>
                        <p className="mt-0.5 text-xs text-slate-700">
                          {lead.destination || 'TBD'}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700">
                        <span>
                          Steps <strong className="text-slate-900">{doneMilestones}</strong>/{milestones.length}
                        </span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span>
                          Docs <strong className="text-slate-900">{verifiedDocs}</strong>/{docs.length}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={lead.stage} />
                      </td>
                      <td className="py-2.5 pl-3 pr-4 text-right">
                        <Link href={`/dashboard/leads/${lead.id}`}>
                          <Button variant="outline" size="sm">
                            Open →
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {recentLeads.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-sm text-slate-600"
                    >
                      No customer files recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
