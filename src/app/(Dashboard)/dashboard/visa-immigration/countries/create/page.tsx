import React from 'react';
import { requireStaffSession } from '@/services/auth/getMe';
import CountryForm from '@/components/module/visa/CountryForm';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';

export const instant = false;

export default async function CreateCountryPage() {
  await requireStaffSession();
  return (
    <div className="mx-auto max-w-6xl space-y-6 py-2">
      <ManagementPageHeader
        title="Add Destination Country"
        description="Create a new destination country profile for public visa checklists and immigration services."
        actionLabel="← Back to Countries"
        actionHref="/dashboard/visa-immigration/countries"
      />
      <CountryForm />
    </div>
  );
}
