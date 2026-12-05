'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createLead } from '@/services/leads/leads.service';
import {
  LeadSource,
  ServiceCategory,
  TourPackage,
  VisaCategory,
  VisaService,
} from '@/types/api';
import { isPackageCategory, SECTOR_CATALOG } from '@/config/brand.config';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function mapVisaCategoryToSector(visaCategory: VisaCategory): ServiceCategory {
  switch (visaCategory) {
    case 'WORK_VISA':
    case 'WORK_PERMIT':
      return 'WORK_PERMIT';
    case 'STUDENT_VISA':
      return 'STUDENT_VISA';
    case 'TOURIST_VISA':
    case 'BUSINESS_VISA':
    case 'OTHER':
    default:
      return 'TOUR';
  }
}

export function CreateLeadForm({
  visaServices = [],
  packages = [],
  redirectPath = '/dashboard/leads',
}: {
  visaServices?: VisaService[];
  packages?: TourPackage[];
  redirectPath?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeVisaServices = visaServices.filter(
    (svc) =>
      svc.publicationStatus === 'PUBLISHED' &&
      (svc.serviceStatus === 'ACCEPTING_INQUIRIES' ||
        svc.serviceStatus === 'LIMITED') &&
      svc.availableQuantity > 0,
  );
  const activePackages = packages.filter(
    (pkg) => !pkg.isArchived && isPackageCategory(pkg.category),
  );

  const defaultCatalogSelection = activeVisaServices[0]
    ? `visa:${activeVisaServices[0].id}`
    : activePackages[0]
      ? `pkg:${activePackages[0].id}`
      : 'custom';

  const [selectedOffering, setSelectedOffering] = useState<string>(
    defaultCatalogSelection,
  );
  const [customCategory, setCustomCategory] =
    useState<ServiceCategory>('WORK_PERMIT');
  const [travelerCount, setTravelerCount] = useState<number>(1);

  const selectedVisa = selectedOffering.startsWith('visa:')
    ? activeVisaServices.find((v) => v.id === selectedOffering.slice(5))
    : undefined;
  const selectedPackage = selectedOffering.startsWith('pkg:')
    ? activePackages.find((p) => p.id === selectedOffering.slice(4))
    : undefined;
  const isCustom = !selectedVisa && !selectedPackage;

  const derivedCategory: ServiceCategory = selectedVisa
    ? mapVisaCategoryToSector(selectedVisa.category)
    : selectedPackage
      ? selectedPackage.category || 'TOUR'
      : customCategory;
  const sectorLabel =
    SECTOR_CATALOG[derivedCategory]?.shortLabel || derivedCategory;

  const derivedDestination = selectedVisa
    ? selectedVisa.country?.name
    : selectedPackage?.destination;

  const derivedFeeAmount = selectedVisa
    ? selectedVisa.agencyServiceFee
      ? Number(selectedVisa.agencyServiceFee) * Math.max(1, travelerCount)
      : undefined
    : selectedPackage
      ? Number(selectedPackage.basePrice) * Math.max(1, travelerCount)
      : undefined;

  const derivedCurrency =
    selectedVisa?.currency || selectedPackage?.currency || 'BDT';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const formData = new FormData(e.currentTarget);
    const pax = Math.max(1, Number(formData.get('travelerCount')) || 1);

    if (selectedVisa && pax > selectedVisa.availableQuantity) {
      setError(
        `Only ${selectedVisa.availableQuantity} slot(s) remaining for ${selectedVisa.title}. Reduce applicant count or restock visa quota first.`,
      );
      return;
    }

    const metadata = selectedVisa
      ? {
          visaServiceId: selectedVisa.id,
          visaServiceTitle: selectedVisa.title,
          countryId: selectedVisa.countryId,
          countryName: selectedVisa.country?.name ?? null,
          visaCategory: selectedVisa.category,
        }
      : selectedPackage
        ? {
            packageId: selectedPackage.id,
            packageTitle: selectedPackage.title,
          }
        : undefined;

    const rawStartDate = String(formData.get('travelStartDate') || '').trim();
    const parsedStartDate =
      rawStartDate && /^\d{4}-\d{2}-\d{2}$/.test(rawStartDate)
        ? new Date(`${rawStartDate}T00:00:00.000Z`)
        : null;
    const travelStartDateIso =
      parsedStartDate && !Number.isNaN(parsedStartDate.getTime())
        ? parsedStartDate.toISOString()
        : undefined;

    startTransition(async () => {
      const res = await createLead({
        category: derivedCategory,
        customerName: String(formData.get('customerName') || '').trim(),
        customerPhone:
          String(formData.get('customerPhone') || '').trim() || undefined,
        customerEmail:
          String(formData.get('customerEmail') || '').trim() || undefined,
        source: (formData.get('source') as LeadSource) || 'WHATSAPP',
        destination: isCustom
          ? String(formData.get('destination') || '').trim() || undefined
          : derivedDestination || undefined,
        travelerCount: pax,
        budget:
          derivedFeeAmount !== undefined && Number.isFinite(derivedFeeAmount)
            ? derivedFeeAmount
            : undefined,
        travelStartDate: travelStartDateIso,
        requirements:
          String(formData.get('requirements') || '').trim() || undefined,
        visaServiceId: selectedVisa?.id,
        metadata,
      });

      if (!res.success) {
        setError(res.message);
        return;
      }

      setSuccessMsg('Inquiry captured successfully!');
      if (res.data?.id && redirectPath.startsWith('/dashboard')) {
        router.push(`/dashboard/leads/${res.data.id}`);
      } else {
        router.refresh();
      }
    });
  };

  const selectClass =
    'flex h-10.5 w-full rounded-xl bg-slate-50/95 px-3.5 py-2 text-sm text-slate-900 ring-1 ring-inset ring-slate-200/80 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E1B4B]/30';

  return (
    <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-bold text-slate-900">
          Customer Inquiry Details
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {successMsg}
            </div>
          )}

          {/* Primary Visa Service / Package Selector */}
          <div className="space-y-2.5 rounded-2xl bg-[#F5F7FF] p-4 sm:p-5">
            <div>
              <Label htmlFor="catalogOffering">
                Visa Service or Tour Package *
              </Label>
              <select
                id="catalogOffering"
                value={selectedOffering}
                onChange={(e) => setSelectedOffering(e.target.value)}
                className="flex h-11 w-full rounded-xl bg-white px-3.5 py-2 text-sm font-medium text-slate-900 shadow-2xs ring-1 ring-inset ring-slate-200/80 transition focus:outline-none focus:ring-2 focus:ring-[#1E1B4B]/30"
              >
                {activeVisaServices.length > 0 && (
                  <optgroup label="Visa & Immigration Services">
                    {activeVisaServices.map((svc) => (
                      <option key={svc.id} value={`visa:${svc.id}`}>
                        {svc.country?.flagEmoji ? `${svc.country.flagEmoji} ` : ''}
                        {svc.title}
                        {svc.country?.name ? ` (${svc.country.name})` : ''}
                        {svc.agencyServiceFee
                          ? ` — ${formatCurrency(svc.agencyServiceFee, svc.currency)}`
                          : ''}
                        {` · ${svc.availableQuantity} left`}
                      </option>
                    ))}
                  </optgroup>
                )}
                {activePackages.length > 0 && (
                  <optgroup label="Tour & Hajj Packages">
                    {activePackages.map((pkg) => (
                      <option key={pkg.id} value={`pkg:${pkg.id}`}>
                        [{pkg.category === 'HAJJ_UMRAH' ? 'Hajj & Umrah' : 'Tour'}] {pkg.title} (
                        {pkg.destination}) — {formatCurrency(pkg.basePrice, pkg.currency)}
                      </option>
                    ))}
                  </optgroup>
                )}
                <option value="custom">
                  Custom / Other Inquiry (Enter sector &amp; destination manually)
                </option>
              </select>
              {activeVisaServices.length === 0 && activePackages.length === 0 && (
                <p className="mt-1.5 text-xs font-medium text-amber-700">
                  No published Visa Services (with quota &gt; 0) or Tour/Hajj Packages are active right now — using Custom Inquiry mode.
                </p>
              )}
            </div>

            {/* Auto-derived info summary from selected Visa / Package */}
            {!isCustom && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700">
                <span>
                  Sector: <strong className="text-[#1E1B4B]">{sectorLabel}</strong>
                </span>
                <span>
                  Destination:{' '}
                  <strong className="text-slate-900">
                    {derivedDestination || 'As specified'}
                  </strong>
                </span>
                <span>
                  Total Fee / Cost:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {derivedFeeAmount !== undefined
                      ? formatCurrency(derivedFeeAmount, derivedCurrency)
                      : 'Fee TBD'}
                  </strong>
                </span>
                {selectedVisa && (
                  <span>
                    Available Quota:{' '}
                    <strong className="text-emerald-700 tabular-nums">
                      {selectedVisa.availableQuantity} / {selectedVisa.totalQuantity} slots
                    </strong>
                  </span>
                )}
                {selectedVisa?._count?.requirements ? (
                  <span>
                    Checklist:{' '}
                    <strong className="text-slate-900">
                      {selectedVisa._count.requirements} docs linked
                    </strong>
                  </span>
                ) : null}
              </div>
            )}
          </div>

          {/* Fallback fields ONLY when Custom inquiry is chosen */}
          {isCustom && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="category">Service Sector *</Label>
                <select
                  id="category"
                  name="category"
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(e.target.value as ServiceCategory)
                  }
                  className={selectClass}
                >
                  <option value="WORK_PERMIT">Work Permit &amp; Job Visa</option>
                  <option value="STUDENT_VISA">Study Abroad &amp; Student Visa</option>
                  <option value="HAJJ_UMRAH">Hajj &amp; Umrah Package</option>
                  <option value="TOUR">Holiday Tour &amp; Tourist Visa</option>
                </select>
              </div>
              <div>
                <Label htmlFor="destination">Preferred Destination</Label>
                <Input
                  id="destination"
                  name="destination"
                  placeholder="e.g., Romania / Saudi Arabia / Malaysia"
                  className="bg-slate-50/95"
                />
              </div>
            </div>
          )}

          {/* Customer-Specific Inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="customerName">Customer Name *</Label>
              <Input
                id="customerName"
                name="customerName"
                placeholder="e.g., Tanvir Ahmed"
                className="bg-slate-50/95"
                required
              />
            </div>
            <div>
              <Label htmlFor="customerPhone">Phone / WhatsApp</Label>
              <Input
                id="customerPhone"
                name="customerPhone"
                placeholder="+88017XXXXXXXX"
                className="bg-slate-50/95"
              />
            </div>
            <div>
              <Label htmlFor="customerEmail">Email Address</Label>
              <Input
                id="customerEmail"
                name="customerEmail"
                type="email"
                placeholder="customer@example.com"
                className="bg-slate-50/95"
              />
            </div>
            <div>
              <Label htmlFor="source">Inquiry Source</Label>
              <select
                id="source"
                name="source"
                className={selectClass}
                defaultValue="WHATSAPP"
              >
                <option value="WHATSAPP">WhatsApp</option>
                <option value="PHONE">Phone Call</option>
                <option value="MESSENGER">Facebook Messenger</option>
                <option value="WEBSITE">Website</option>
                <option value="WALK_IN">Walk-In</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <Label htmlFor="travelStartDate">Preferred Travel Date</Label>
              <Input
                id="travelStartDate"
                name="travelStartDate"
                type="date"
                className="bg-slate-50/95"
              />
            </div>
            <div>
              <Label htmlFor="travelerCount">
                Applicant / Traveler Count
                {selectedVisa ? ` (Max ${selectedVisa.availableQuantity})` : ''}
              </Label>
              <Input
                id="travelerCount"
                name="travelerCount"
                type="number"
                min={1}
                max={selectedVisa ? selectedVisa.availableQuantity : undefined}
                value={travelerCount}
                onChange={(e) =>
                  setTravelerCount(Math.max(1, Number(e.target.value) || 1))
                }
                className="bg-slate-50/95"
              />
              {selectedVisa && travelerCount > selectedVisa.availableQuantity && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  Exceeds remaining quota ({selectedVisa.availableQuantity} slot
                  {selectedVisa.availableQuantity === 1 ? '' : 's'} left).
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="requirements">
              Customer Message / Special Notes (Bangla, English, or Banglish)
            </Label>
            <Textarea
              id="requirements"
              name="requirements"
              placeholder="Paste customer's inquiry, passport status, or notes here..."
              className="bg-slate-50/95"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <Button type="submit" variant="secondary" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save Inquiry Lead'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
