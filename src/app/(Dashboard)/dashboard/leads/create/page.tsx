import { requireStaffSession } from '@/services/auth/getMe';
import { getPackages } from '@/services/packages/packages.service';
import { getAdminVisaServicesAction } from '@/services/visa/visa.service';
import { isPackageCategory } from '@/config/brand.config';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';
import { CreateLeadForm } from '@/components/module/leads/CreateLeadForm';

export const instant = false;

export default async function CreateLeadPage() {
  await requireStaffSession();

  const [visaServicesRes, packagesRes] = await Promise.all([
    getAdminVisaServicesAction({
      limit: 100,
      publicationStatus: 'PUBLISHED',
    }),
    getPackages({ limit: 100, isArchived: false }),
  ]);

  const visaServices = (visaServicesRes?.data || []).filter(
    (svc) =>
      svc.publicationStatus === 'PUBLISHED' &&
      (svc.serviceStatus === 'ACCEPTING_INQUIRIES' ||
        svc.serviceStatus === 'LIMITED') &&
      svc.availableQuantity > 0,
  );
  const packages = (packagesRes?.data || []).filter(
    (pkg) => !pkg.isArchived && isPackageCategory(pkg.category),
  );

  return (
    <div className="space-y-4">
      <ManagementPageHeader
        title="Record Customer Inquiry"
        description="Choose the Visa Service or Tour Package the customer inquired about — country, sector, fee, and checklist load automatically."
        actionLabel="← Back to Leads"
        actionHref="/dashboard/leads"
      />
      <CreateLeadForm visaServices={visaServices} packages={packages} />
    </div>
  );
}
