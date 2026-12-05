import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireStaffSession } from '@/services/auth/getMe';
import { getAdminCountriesAction } from '@/services/visa/visa.service';
import VisaServiceForm from '@/components/module/visa/VisaServiceForm';

export const instant = false;

export default async function CreateVisaServicePage() {
  await requireStaffSession();
  const countriesRes = await getAdminCountriesAction({ limit: 100 });
  const countries = countriesRes?.data || [];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/dashboard/visa-immigration/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E1B4B] transition-colors hover:text-[#110E33]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Visa Services
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Create Visa or Immigration Service
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Define a destination visa service, required documents checklist, step-by-step assistance,
            fees, and compliance disclaimers.
          </p>
        </div>
      </div>

      <VisaServiceForm countries={countries} />
    </div>
  );
}
