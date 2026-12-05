import React from 'react';
import Link from 'next/link';
import { requireStaffSession } from '@/services/auth/getMe';
import { getAdminVisaServicesAction } from '@/services/visa/visa.service';
import {
  AgencyServiceStatusBadge,
  VisaCategoryBadge,
  VisaPublicationBadge,
} from '@/components/module/visa/VisaStatusBadges';
import { QuickVisaServiceActions } from '@/components/module/visa/VisaServiceActionsClient';
import { VisaSubNav } from '@/components/module/visa/VisaSubNav';
import SearchFilter from '@/components/shared/SearchFilter';
import SelectFilter from '@/components/shared/SelectFilter';
import TablePagination from '@/components/shared/TablePagination';
import {
  AgencyServiceStatus,
  VisaCategory,
  VisaPublicationStatus,
  VisaService,
} from '@/types/api';


export const instant = false;

export default async function AdminVisaServicesListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireStaffSession();
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const search = params.search || '';
  const category = params.category || '';
  const publicationStatus = params.publicationStatus || '';
  const serviceStatus = params.serviceStatus || '';

  const res = await getAdminVisaServicesAction({
    page,
    limit,
    search: search || undefined,
    category: (category as VisaCategory) || undefined,
    publicationStatus: (publicationStatus as VisaPublicationStatus) || undefined,
    serviceStatus: (serviceStatus as AgencyServiceStatus) || undefined,
  });

  const services = res?.data || [];
  const meta = res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <VisaSubNav />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Visa & Permit Services</h1>
        <Link
          href="/dashboard/visa-immigration/services/create"
          className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition shadow-xs"
        >
          + Create Visa Service
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1">
          <SearchFilter placeholder="Search by service title, slug, or description..." />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SelectFilter
            paramName="category"
            placeholder="All Categories"
            options={[
              { label: 'Student Visa', value: 'STUDENT_VISA' },
              { label: 'Work Visa', value: 'WORK_VISA' },
              { label: 'Work Permit', value: 'WORK_PERMIT' },
              { label: 'Tourist Visa', value: 'TOURIST_VISA' },
              { label: 'Business Visa', value: 'BUSINESS_VISA' },
              { label: 'Other', value: 'OTHER' },
            ]}
          />
          <SelectFilter
            paramName="publicationStatus"
            placeholder="All Publication States"
            options={[
              { label: 'Published', value: 'PUBLISHED' },
              { label: 'Draft', value: 'DRAFT' },
              { label: 'Archived', value: 'ARCHIVED' },
            ]}
          />
          <SelectFilter
            paramName="serviceStatus"
            placeholder="All Availability"
            options={[
              { label: 'Accepting Inquiries', value: 'ACCEPTING_INQUIRIES' },
              { label: 'Limited', value: 'LIMITED' },
              { label: 'Temporarily Paused', value: 'TEMPORARILY_PAUSED' },
              { label: 'Not Offered', value: 'NOT_OFFERED' },
            ]}
          />
        </div>
      </div>

      {/* Mobile Cards + Scrollable Desktop Table */}
      <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs md:hidden">
        {services.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-stone-500">
            No visa services found.
          </div>
        ) : (
          services.map((svc: VisaService) => (
            <div key={svc.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{svc.title}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {svc.country?.name} • /{svc.slug}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-800 tabular-nums">
                  {svc.agencyServiceFee
                    ? `${svc.currency} ${Number(svc.agencyServiceFee).toLocaleString()}`
                    : 'TBD'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <VisaCategoryBadge
                  category={svc.category}
                  customLabel={svc.customCategoryLabel}
                />
                <VisaPublicationBadge status={svc.publicationStatus} />
                <AgencyServiceStatusBadge status={svc.serviceStatus} />
              </div>

              <div className="flex items-center justify-between text-xs text-stone-600 tabular-nums">
                <span>
                  Quota: <strong>{svc.availableQuantity}</strong> / {svc.totalQuantity}
                </span>
                <span>
                  {svc.requirements?.length ?? 0} Docs • {svc._count?.inquiries ?? 0} Inquiries
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
                <Link
                  href={`/dashboard/visa-immigration/services/${svc.id}`}
                  className="text-xs font-semibold text-[#1E1B4B] hover:underline"
                >
                  Edit Details &amp; Checklist →
                </Link>
                <QuickVisaServiceActions
                  serviceId={svc.id}
                  publicationStatus={svc.publicationStatus}
                  serviceStatus={svc.serviceStatus}
                  availableQuantity={svc.availableQuantity}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-stone-200/90 bg-white shadow-2xs md:block">
        <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
          <thead className="bg-[#F7F8FC] text-[11px] font-bold uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-4 py-3">Service & Country</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Publication</th>
              <th className="px-4 py-3">Agency Availability</th>
              <th className="px-4 py-3">Quota</th>
              <th className="px-4 py-3">Total Cost &amp; Docs</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {services.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-stone-500">
                  No visa services found.
                </td>
              </tr>
            ) : (
              services.map((svc: VisaService) => (
                <tr key={svc.id} className="hover:bg-[#F7F8FC]/70">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{svc.title}</div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {svc.country?.name} • /{svc.slug}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <VisaCategoryBadge
                      category={svc.category}
                      customLabel={svc.customCategoryLabel}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <VisaPublicationBadge status={svc.publicationStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <AgencyServiceStatusBadge status={svc.serviceStatus} />
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {svc.availableQuantity <= 0 ? (
                      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        0 / {svc.totalQuantity} · Auto-Paused
                      </span>
                    ) : svc.availableQuantity <= 2 ? (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {svc.availableQuantity} / {svc.totalQuantity} left
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {svc.availableQuantity} / {svc.totalQuantity} left
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600 tabular-nums">
                    <div className="font-semibold text-slate-800">
                      {svc.agencyServiceFee
                        ? `${svc.currency} ${Number(svc.agencyServiceFee).toLocaleString()}`
                        : 'TBD'}
                    </div>
                    <div className="text-stone-400">
                      {svc.requirements?.length ?? 0} Docs • {svc._count?.inquiries ?? 0} Inquiries
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      <Link
                        href={`/dashboard/visa-immigration/services/${svc.id}`}
                        className="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        Edit Details & Checklist
                      </Link>
                      <QuickVisaServiceActions
                        serviceId={svc.id}
                        publicationStatus={svc.publicationStatus}
                        serviceStatus={svc.serviceStatus}
                        availableQuantity={svc.availableQuantity}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        totalPages={meta.totalPages}
      />
    </div>
  );
}
