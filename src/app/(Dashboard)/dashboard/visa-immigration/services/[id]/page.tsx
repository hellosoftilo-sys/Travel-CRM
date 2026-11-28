import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireStaffSession } from '@/services/auth/getMe';
import {
  getAdminCountriesAction,
  getAdminVisaServiceByIdAction,
} from '@/services/visa/visa.service';
import VisaServiceForm from '@/components/module/visa/VisaServiceForm';

export const instant = false;

export default async function EditVisaServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession();
  const { id } = await params;
  const [service, countriesRes] = await Promise.all([
    getAdminVisaServiceByIdAction(id),
    getAdminCountriesAction({ limit: 100 }),
  ]);

  if (!service) {
    notFound();
  }

  const countries = countriesRes?.data || [];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/dashboard/visa-immigration/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A3A23] transition-colors hover:text-[#062416]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Visa Services
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Edit Visa Service: {service.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Update document checklist, assistance steps, availability state, fees, and publication
            settings.
          </p>
        </div>
        {service.country && (
          <Link
            href={`/visa-services/${service.country.slug}/${service.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0A3A23] shadow-sm transition-colors hover:bg-[#edf7f1]"
          >
            View Public Service Page
            <ExternalLink className="h-4 w-4" />
          </Link>
        )}
      </div>

      <VisaServiceForm countries={countries} initialData={service} />
    </div>
  );
}
