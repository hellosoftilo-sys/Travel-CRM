import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaffSession } from '@/services/auth/getMe';
import { getAdminCountryByIdAction } from '@/services/visa/visa.service';
import CountryForm from '@/components/module/visa/CountryForm';
import {
  AgencyServiceStatusBadge,
  VisaCategoryBadge,
  VisaPublicationBadge,
} from '@/components/module/visa/VisaStatusBadges';


export const instant = false;

export default async function EditCountryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession();
  const { id } = await params;
  const country = await getAdminCountryByIdAction(id);

  if (!country) {
    notFound();
  }

  const services = country.visaServices || [];

  return (
    <div className="mx-auto max-w-6xl space-y-8 py-2">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Edit Country: {country.flagEmoji} {country.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Update coverage status, cover photo, public overview, and inspect linked visa services.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/visa-immigration/countries"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Back to Countries
          </Link>
          <Link
            href={`/visa-services/${country.slug}`}
            target="_blank"
            className="rounded-xl border border-[#1E1B4B]/25 bg-[#EEF2FF] px-3.5 py-2 text-xs font-bold text-[#1E1B4B] transition hover:bg-[#1E1B4B] hover:text-white"
          >
            Preview Public Page ↗
          </Link>
        </div>
      </div>

      <CountryForm initialData={country} />

      {/* Associated Visa Services */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1E1B4B]">
            Visa Services for {country.name} ({services.length})
          </h2>
          <Link
            href="/dashboard/visa-immigration/services/create"
            className="rounded-xl bg-[#1E1B4B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#110E33]"
          >
            + Add Service
          </Link>
        </div>

        {services.length === 0 ? (
          <p className="text-sm text-slate-500">
            No visa services configured for this country yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <VisaCategoryBadge
                      category={svc.category}
                      customLabel={svc.customCategoryLabel}
                    />
                    <span className="font-semibold text-slate-900">{svc.title}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">/{svc.slug}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <VisaPublicationBadge status={svc.publicationStatus} />
                  <AgencyServiceStatusBadge status={svc.serviceStatus} />
                  <Link
                    href={`/dashboard/visa-immigration/services/${svc.id}`}
                    className="text-xs font-bold text-[#1E1B4B] hover:text-[#D9480F] hover:underline"
                  >
                    Edit →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
