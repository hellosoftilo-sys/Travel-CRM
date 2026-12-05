import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireStaffSession } from '@/services/auth/getMe';
import { getSingleLead } from '@/services/leads/leads.service';
import { getPackages } from '@/services/packages/packages.service';
import { getAdminVisaServicesAction } from '@/services/visa/visa.service';
import { isPackageCategory } from '@/config/brand.config';
import { LeadWorkspaceClient } from '@/components/module/leads/LeadWorkspaceClient';
import { MarkLeadNotificationsRead } from '@/components/module/dashboard/MarkLeadNotificationsRead';


export const instant = false;

export default async function LeadDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [lead, packagesRes, visaServicesRes, user] = await Promise.all([
    getSingleLead(id),
    getPackages({ limit: 50, isArchived: false }),
    getAdminVisaServicesAction({ limit: 50, publicationStatus: 'PUBLISHED' }),
    requireStaffSession(),
  ]);

  if (!lead) {
    notFound();
  }

  const tourPackages = (packagesRes?.data || []).filter(
    (pkg) => !pkg.isArchived && isPackageCategory(pkg.category),
  );
  const visaServices = (visaServicesRes?.data || []).filter(
    (svc) =>
      svc.publicationStatus === 'PUBLISHED' &&
      (svc.serviceStatus === 'ACCEPTING_INQUIRIES' ||
        svc.serviceStatus === 'LIMITED') &&
      svc.availableQuantity > 0,
  );

  return (
    <div className="space-y-4">
      <MarkLeadNotificationsRead leadId={lead.id} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/leads"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E1B4B] transition hover:text-[#110E33]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Leads &amp; Visa Files
        </Link>
      </div>

      <LeadWorkspaceClient
        lead={lead}
        packages={tourPackages}
        visaServices={visaServices}
        userRole={user?.role || 'SALES_AGENT'}
      />
    </div>
  );
}
