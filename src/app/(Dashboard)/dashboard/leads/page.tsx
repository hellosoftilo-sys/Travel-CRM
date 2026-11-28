import Link from 'next/link';
import { requireStaffSession } from '@/services/auth/getMe';
import { getLeads } from '@/services/leads/leads.service';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { SearchFilter } from '@/components/shared/SearchFilter';
import { SelectFilter } from '@/components/shared/SelectFilter';
import { ClearFiltersButton } from '@/components/shared/ClearFiltersButton';
import { TablePagination } from '@/components/shared/TablePagination';
import { formatCurrency } from '@/lib/utils';
import { SECTOR_CATALOG } from '@/config/brand.config';
import { LeadSource, LeadStage, ServiceCategory } from '@/types/api';

export const instant = false;

interface LeadsPageProps {
  searchParams?: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    category?: ServiceCategory;
    eligibilityStatus?: string;
    stage?: LeadStage;
    source?: LeadSource;
    destination?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }>;
}

const CATEGORY_OPTIONS = [
  { label: 'Holiday Tour', value: 'TOUR' },
  { label: 'Hajj & Umrah', value: 'HAJJ_UMRAH' },
  { label: 'Work Permit', value: 'WORK_PERMIT' },
  { label: 'Student Visa', value: 'STUDENT_VISA' },
];

const ELIGIBILITY_OPTIONS = [
  { label: 'High Match', value: 'HIGH_MATCH' },
  { label: 'Conditional Match', value: 'CONDITIONAL_MATCH' },
  { label: 'Low Match', value: 'LOW_MATCH' },
];

const STAGE_OPTIONS = [
  { label: 'New', value: 'NEW' },
  { label: 'Qualified', value: 'QUALIFIED' },
  { label: 'Quoted', value: 'QUOTED' },
  { label: 'Follow Up', value: 'FOLLOW_UP' },
  { label: 'Won', value: 'WON' },
  { label: 'Lost', value: 'LOST' },
];

const SOURCE_OPTIONS = [
  { label: 'Phone', value: 'PHONE' },
  { label: 'WhatsApp', value: 'WHATSAPP' },
  { label: 'Messenger', value: 'MESSENGER' },
  { label: 'Website', value: 'WEBSITE' },
  { label: 'Walk-in', value: 'WALK_IN' },
  { label: 'Other', value: 'OTHER' },
];

const SORT_BY_OPTIONS = [
  { label: 'Newest First', value: 'createdAt' },
  { label: 'Customer Name', value: 'customerName' },
  { label: 'Budget', value: 'budget' },
  { label: 'Travel Date', value: 'travelStartDate' },
  { label: 'Stage', value: 'stage' },
];

export default async function DashboardLeadsPage({
  searchParams,
}: LeadsPageProps) {
  await requireStaffSession();
  const resolvedParams = (await searchParams) ?? {};
  const page = Math.max(1, Number(resolvedParams.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(resolvedParams.limit) || 20));

  const leadsRes = await getLeads({
    page,
    limit,
    search: resolvedParams.search,
    category: resolvedParams.category,
    eligibilityStatus: resolvedParams.eligibilityStatus,
    stage: resolvedParams.stage,
    source: resolvedParams.source,
    destination: resolvedParams.destination,
    sortBy: resolvedParams.sortBy,
    sortOrder: resolvedParams.sortOrder,
  });

  return (
    <div className="space-y-5">
      <ManagementPageHeader
        title="Leads & Visa Files"
        actionLabel="+ New Customer Inquiry"
        actionHref="/dashboard/leads/create"
      >
        <Link href="/dashboard/visa-immigration/inquiries">
          <Button variant="outline" size="sm">
            Web Visa Inquiries →
          </Button>
        </Link>
      </ManagementPageHeader>

      <Card className="overflow-hidden border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <CardContent className="p-0">
          {/* Clean Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 bg-white px-5 py-3.5">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <SearchFilter
                paramName="search"
                placeholder="Search name, phone, #code, destination..."
                className="min-w-[220px] max-w-sm"
              />
              <SelectFilter
                paramName="category"
                placeholder="All Sectors"
                options={CATEGORY_OPTIONS}
              />
              <SelectFilter
                paramName="stage"
                placeholder="All Stages"
                options={STAGE_OPTIONS}
              />
              <SelectFilter
                paramName="eligibilityStatus"
                placeholder="All Eligibility"
                options={ELIGIBILITY_OPTIONS}
              />
              <SelectFilter
                paramName="source"
                placeholder="All Sources"
                options={SOURCE_OPTIONS}
              />
              <SelectFilter
                paramName="sortBy"
                placeholder="Sort By"
                options={SORT_BY_OPTIONS}
              />
              <ClearFiltersButton />
            </div>

            <span className="text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums">
              {leadsRes.data.length} of <strong className="text-slate-900">{leadsRes.meta.total}</strong> files
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-100/70 text-xs font-semibold text-slate-700">
                <tr>
                  <th className="py-3 pl-5 pr-3 font-semibold">Customer</th>
                  <th className="py-3 px-3 font-semibold">Service &amp; Destination</th>
                  <th className="py-3 px-3 font-semibold">Progress</th>
                  <th className="py-3 px-3 font-semibold">Budget</th>
                  <th className="py-3 px-3 font-semibold">Stage</th>
                  <th className="py-3 pl-3 pr-5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {leadsRes.data.map((lead) => {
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
                  const milestonePct =
                    milestones.length > 0
                      ? Math.round((doneMilestones / milestones.length) * 100)
                      : 0;

                  return (
                    <tr
                      key={lead.id}
                      className="group border-b border-slate-200/80 odd:bg-white even:bg-slate-50/65 transition-colors hover:bg-[#edf7f1]/45 align-middle last:border-b-0"
                    >
                      {/* 1. Customer */}
                      <td className="py-3.5 pl-5 pr-3 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/dashboard/leads/${lead.id}`}
                            className="truncate max-w-[190px] font-semibold text-slate-900 group-hover:text-[#0A3A23]"
                          >
                            {lead.customerName}
                          </Link>
                          {lead.trackingCode && (
                            <Link
                              href={`/track-status?code=${lead.trackingCode}`}
                              target="_blank"
                              title="Open Public Client Tracker"
                              className="font-mono text-xs text-slate-500 hover:text-[#0A3A23]"
                            >
                              #{lead.trackingCode}
                            </Link>
                          )}
                        </div>
                        <p className="mt-0.5 truncate max-w-[240px] text-xs text-slate-600">
                          {lead.customerPhone || lead.customerEmail || 'No contact'}
                        </p>
                      </td>

                      {/* 2. Service & Destination */}
                      <td className="py-3.5 px-3 max-w-[220px]">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {sectorMeta.shortLabel}
                        </p>
                        <p
                          title={lead.destination || 'TBD'}
                          className="mt-0.5 truncate text-xs text-slate-600"
                        >
                          {lead.destination || 'TBD'}
                        </p>
                      </td>

                      {/* 3. Progress */}
                      <td className="py-3.5 px-3 w-[165px]">
                        <p className="text-xs text-slate-700 whitespace-nowrap tabular-nums">
                          {doneMilestones}/{milestones.length} steps · {verifiedDocs}/{docs.length} docs
                        </p>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-200/80">
                          <div
                            className="h-full rounded-full bg-[#0A3A23] transition-all"
                            style={{ width: `${milestonePct}%` }}
                          />
                        </div>
                      </td>

                      {/* 4. Budget & Billing */}
                      <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                        {lead.financialSummary && lead.financialSummary.totalBilled > 0 ? (
                          <div>
                            <div className="font-semibold text-slate-900">
                              {formatCurrency(
                                lead.financialSummary.totalBilled,
                                lead.financialSummary.currency,
                              )}
                            </div>
                            <div
                              className={`text-xs font-medium ${
                                lead.financialSummary.dueAmount > 0
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {lead.financialSummary.dueAmount > 0
                                ? `Due ${formatCurrency(
                                    lead.financialSummary.dueAmount,
                                    lead.financialSummary.currency,
                                  )}`
                                : 'Paid ✓'}
                            </div>
                          </div>
                        ) : (
                          <span className="font-semibold text-slate-900">
                            {formatCurrency(lead.budget)}
                          </span>
                        )}
                      </td>

                      {/* 5. Stage */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={lead.stage} />
                      </td>

                      {/* 6. Action */}
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <Link
                          href={`/dashboard/leads/${lead.id}`}
                          className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-[#0A3A23] transition-colors hover:bg-[#edf7f1]"
                        >
                          Open →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {leadsRes.data.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-sm text-slate-600"
                    >
                      No customer files matched your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 pb-4">
            <TablePagination
              page={leadsRes.meta.page}
              limit={leadsRes.meta.limit}
              total={leadsRes.meta.total}
              totalPages={leadsRes.meta.totalPages}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
