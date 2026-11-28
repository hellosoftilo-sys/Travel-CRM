'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BadgeDollarSign,
  FileCheck2,
  Globe2,
  ListChecks,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AgencyServiceStatus,
  Country,
  VisaCategory,
  VisaPublicationStatus,
  VisaService,
} from '@/types/api';
import { createVisaServiceAction, updateVisaServiceAction } from '@/services/visa/visa.service';

interface VisaServiceFormProps {
  countries: Country[];
  initialData?: VisaService;
}

interface RequirementDraft {
  title: string;
  description: string;
  isMandatory: boolean;
}

const fieldClass =
  'w-full rounded-xl bg-slate-50/95 px-4 py-2.5 text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-500 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25';

const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-800';

const sectionCardClass =
  'w-full rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]';

export default function VisaServiceForm({ countries, initialData }: VisaServiceFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    countryId: initialData?.countryId || countries[0]?.id || '',
    category: (initialData?.category || 'STUDENT_VISA') as VisaCategory,
    customCategoryLabel: initialData?.customCategoryLabel || '',
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    shortDescription: initialData?.shortDescription || '',
    fullDescription: initialData?.fullDescription || '',
    eligibilityInfo: initialData?.eligibilityInfo || '',
    estimatedProcessingTime: initialData?.estimatedProcessingTime || '',
    agencyServiceFee: initialData?.agencyServiceFee ? String(initialData.agencyServiceFee) : '',
    governmentFeeInfo: initialData?.governmentFeeInfo || '',
    currency: initialData?.currency || 'BDT',
    disclaimer:
      initialData?.disclaimer ||
      'Visa issuance and work/study permit decisions are at the sole discretion of the respective embassy or immigration authority. Agency consultancy does not guarantee approval.',
    informationSourceUrl: initialData?.informationSourceUrl || '',
    publicationStatus: (initialData?.publicationStatus || 'DRAFT') as VisaPublicationStatus,
    serviceStatus: (initialData?.serviceStatus || 'ACCEPTING_INQUIRIES') as AgencyServiceStatus,
    availableQuantity: String(initialData?.availableQuantity ?? 1),
    isFeatured: initialData?.isFeatured ?? false,
    displayOrder: initialData?.displayOrder ?? 0,
  });

  const [steps, setSteps] = useState<string[]>(
    initialData?.applicationProcessSteps && initialData.applicationProcessSteps.length > 0
      ? initialData.applicationProcessSteps
      : [''],
  );

  const [requirements, setRequirements] = useState<RequirementDraft[]>(
    initialData?.requirements?.map((r) => ({
      title: r.title,
      description: r.description || '',
      isMandatory: r.isMandatory,
    })) || [
      {
        title: 'Valid Passport (minimum 6 months validity)',
        description: 'Clear scan of bio-data page and previous visas if applicable',
        isMandatory: true,
      },
    ],
  );

  const handleTitleChange = (title: string) => {
    const autoSlug = !initialData
      ? title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
      : formData.slug;
    setFormData((prev) => ({ ...prev, title, slug: autoSlug }));
  };

  const addRequirement = () => {
    setRequirements((prev) => [...prev, { title: '', description: '', isMandatory: true }]);
  };

  const removeRequirement = (idx: number) => {
    setRequirements((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateRequirement = (idx: number, field: keyof RequirementDraft, value: string | boolean) => {
    setRequirements((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  };

  const addStep = () => {
    setSteps((prev) => [...prev, '']);
  };

  const updateStep = (idx: number, value: string) => {
    setSteps((prev) => prev.map((step, i) => (i === idx ? value : step)));
  };

  const removeStep = (idx: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveStep = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const minQty = initialData ? 0 : 1;
    const rawQty = formData.availableQuantity.trim();
    const parsedQty = Number(rawQty);

    if (!rawQty || !Number.isInteger(parsedQty) || parsedQty < minQty) {
      setError(
        initialData
          ? 'Available visa quantity cannot be negative or blank.'
          : 'Available visa quantity is required and must be at least 1.',
      );
      return;
    }

    if (formData.publicationStatus === 'PUBLISHED' && parsedQty <= 0) {
      setError(
        'Cannot publish a visa service with 0 available slots. Increase available quantity to at least 1 first.',
      );
      return;
    }

    setLoading(true);

    const cleanedSteps = steps.map((s) => s.trim()).filter(Boolean);
    const shouldAutoPause =
      parsedQty <= 0 && formData.publicationStatus !== 'ARCHIVED';

    const payload: Parameters<typeof createVisaServiceAction>[0] = {
      countryId: formData.countryId,
      category: formData.category,
      customCategoryLabel:
        formData.category === 'OTHER' ? formData.customCategoryLabel : undefined,
      title: formData.title,
      slug: formData.slug || undefined,
      shortDescription: formData.shortDescription,
      fullDescription: formData.fullDescription || '',
      eligibilityInfo: formData.eligibilityInfo || undefined,
      applicationProcessSteps: cleanedSteps,
      estimatedProcessingTime: formData.estimatedProcessingTime || undefined,
      agencyServiceFee:
        formData.agencyServiceFee.trim() !== ''
          ? Number(formData.agencyServiceFee)
          : undefined,
      governmentFeeInfo: formData.governmentFeeInfo || undefined,
      currency: formData.currency || 'BDT',
      disclaimer: formData.disclaimer || undefined,
      informationSourceUrl: formData.informationSourceUrl || undefined,
      availableQuantity: parsedQty,
      publicationStatus: shouldAutoPause ? 'DRAFT' : formData.publicationStatus,
      serviceStatus: shouldAutoPause
        ? 'TEMPORARILY_PAUSED'
        : formData.serviceStatus,
      isFeatured: shouldAutoPause ? false : formData.isFeatured,
      displayOrder: Number(formData.displayOrder) || 0,
      requirements: requirements
        .filter((r) => r.title.trim().length > 0)
        .map((r, index) => ({
          title: r.title.trim(),
          description: r.description.trim() || undefined,
          isMandatory: r.isMandatory,
          displayOrder: index + 1,
        })),
    };

    const res = initialData
      ? await updateVisaServiceAction(initialData.id, payload)
      : await createVisaServiceAction(payload);

    setLoading(false);

    if (!res.success) {
      setError(res.message || 'Failed to save visa service');
      return;
    }

    router.push('/dashboard/visa-immigration/services');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-rose-50/90 px-5 py-4 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Soft Compliance Banner */}
      <div className="flex items-start gap-3 rounded-2xl bg-amber-50/80 px-5 py-4 text-sm leading-relaxed text-amber-950">
        <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D9822B]" />
        <p>
          <strong className="font-semibold text-amber-950">Compliance Notice:</strong> Never
          advertise guaranteed visas, guaranteed work permits, or guaranteed embassy approvals.
          Clearly distinguish agency service availability from official government visa decisions.
        </p>
      </div>

      {/* Section 1: Core Service Identity */}
      <section className={sectionCardClass}>
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf7f1] text-[#0A3A23]">
            <Globe2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Service Classification & Identity
            </h2>
            <p className="text-sm text-slate-600">
              Select the target country, visa category, and public listing title
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>
                Destination Country <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.countryId}
                onChange={(e) => setFormData({ ...formData, countryId: e.target.value })}
                className={fieldClass}
              >
                <option value="" disabled>
                  Select Country
                </option>
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.flagEmoji} {c.name} ({c.isoCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Visa Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as VisaCategory })
                }
                className={fieldClass}
              >
                <option value="STUDENT_VISA">Student Visa Assistance</option>
                <option value="WORK_VISA">Work Visa Assistance</option>
                <option value="WORK_PERMIT">Work Permit Assistance</option>
                <option value="TOURIST_VISA">Tourist Visa Assistance</option>
                <option value="BUSINESS_VISA">Business Visa Assistance</option>
                <option value="OTHER">Other (Custom Label)</option>
              </select>
            </div>

            {formData.category === 'OTHER' && (
              <div>
                <label className={labelClass}>
                  Custom Category Label <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.customCategoryLabel}
                  onChange={(e) =>
                    setFormData({ ...formData, customCategoryLabel: e.target.value })
                  }
                  placeholder="e.g., Dependent / Family Reunification Visa"
                  className={fieldClass}
                />
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                Service Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., Student Visa File & Admission Assistance"
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                URL Slug <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase() })}
                placeholder="student-visa-assistance"
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Short Summary <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={600}
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              placeholder="Concise summary shown on country cards and service listings..."
              className={fieldClass}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Publication & Availability */}
      <section className={sectionCardClass}>
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D9822B]">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Publication, Availability & Priority
            </h2>
            <p className="text-sm text-slate-600">
              Control public visibility, inquiry intake state, and display order
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-2xl bg-[#F4F9F6] p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-900">
              1. Publication Status
            </label>
            <p className="mb-2 text-xs text-slate-600">Controls visibility on the public website</p>
            <select
              value={formData.publicationStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  publicationStatus: e.target.value as VisaPublicationStatus,
                })
              }
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
            >
              <option value="DRAFT">DRAFT (Internal Only)</option>
              <option
                value="PUBLISHED"
                disabled={Number(formData.availableQuantity) <= 0}
              >
                {Number(formData.availableQuantity) <= 0
                  ? 'PUBLISHED (Requires >= 1 slot)'
                  : 'PUBLISHED (Live on Website)'}
              </option>
              <option value="ARCHIVED">ARCHIVED (Hidden)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-900">
              2. Agency Service Availability
            </label>
            <p className="mb-2 text-xs text-slate-600">Controls whether inquiries are accepted</p>
            <select
              value={formData.serviceStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  serviceStatus: e.target.value as AgencyServiceStatus,
                })
              }
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
            >
              <option value="ACCEPTING_INQUIRIES">ACCEPTING_INQUIRIES</option>
              <option value="LIMITED">LIMITED (Selective Intake)</option>
              <option value="TEMPORARILY_PAUSED">TEMPORARILY_PAUSED (Form Disabled)</option>
              <option value="NOT_OFFERED">NOT_OFFERED (Form Disabled)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-900">
              3. Available Visa Quota <span className="text-rose-500">*</span>
            </label>
            <p className="mb-2 text-xs text-slate-600">
              {initialData
                ? `Total capacity: ${initialData.totalQuantity} • Auto-pauses at 0`
                : 'Required (min 1) • Auto-unpublishes at 0'}
            </p>
            <input
              type="number"
              required
              min={initialData ? 0 : 1}
              step={1}
              value={formData.availableQuantity}
              onChange={(e) => {
                const val = e.target.value;
                const parsed = Number(val);
                if (val.trim() !== '' && Number.isFinite(parsed) && parsed <= 0 && initialData) {
                  setFormData((prev) => ({
                    ...prev,
                    availableQuantity: val,
                    publicationStatus:
                      prev.publicationStatus === 'ARCHIVED' ? 'ARCHIVED' : 'DRAFT',
                    serviceStatus: 'TEMPORARILY_PAUSED',
                    isFeatured: false,
                  }));
                } else {
                  setFormData((prev) => ({ ...prev, availableQuantity: val }));
                }
              }}
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-2xs tabular-nums transition-all focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-900">
              4. Display Order & Featured
            </label>
            <p className="mb-2 text-xs text-slate-600">Sorting priority on public pages</p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                min={0}
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                className="w-24 rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-[#edf7f1]">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#0A3A23]"
                />
                Featured Service
              </label>
            </div>
          </div>
        </div>
        {Number(formData.availableQuantity) <= 0 && formData.availableQuantity.trim() !== '' && (
          <div className="mt-3 rounded-xl bg-amber-50/90 px-4 py-2.5 text-xs font-medium text-amber-800">
            Available quota is 0 — saving keeps this service in{' '}
            <strong>DRAFT + TEMPORARILY_PAUSED</strong> and hides it from the public website and Lead Creation form until restocked.
          </div>
        )}
      </section>

      {/* Section 3: Detailed Descriptions */}
      <section className={sectionCardClass}>
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">Service Scope & Eligibility</h2>
          <p className="text-sm text-slate-600">
            Explain the scope of agency support and general applicant eligibility criteria
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Service Description</label>
            <textarea
              rows={4}
              value={formData.fullDescription}
              onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
              placeholder="Detailed scope of what our agency assists with..."
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>General Eligibility Guidance</label>
            <textarea
              rows={4}
              value={formData.eligibilityInfo}
              onChange={(e) => setFormData({ ...formData, eligibilityInfo: e.target.value })}
              placeholder="General eligibility criteria applicants should review before inquiring..."
              className={fieldClass}
            />
          </div>
        </div>
      </section>

      {/* Section 4: Required Documents Checklist */}
      <section className={sectionCardClass}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf7f1] text-[#0A3A23]">
              <FileCheck2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Required Documents Checklist ({requirements.length})
              </h2>
              <p className="text-sm text-slate-600">
                Structured document checklist displayed on the public service page
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addRequirement}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf7f1] px-4 py-2 text-sm font-semibold text-[#0A3A23] transition-colors hover:bg-[#dceee3]"
          >
            <Plus className="h-4 w-4" />
            Add Document Item
          </button>
        </div>

        {requirements.length === 0 ? (
          <div className="rounded-xl bg-slate-50/90 px-4 py-6 text-center text-sm text-slate-600">
            No document items added yet. Click &ldquo;Add Document Item&rdquo; to include checklist
            items.
          </div>
        ) : (
          <div className="space-y-3">
            {requirements.map((req, idx) => (
              <div
                key={idx}
                className="grid items-center gap-3 rounded-xl bg-slate-50/90 p-3.5 md:grid-cols-12"
              >
                <div className="flex items-center gap-2.5 md:col-span-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#0A3A23] shadow-2xs">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="Document Title (e.g., Valid Passport)"
                    value={req.title}
                    onChange={(e) => updateRequirement(idx, 'title', e.target.value)}
                    className="w-full rounded-xl bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
                  />
                </div>
                <div className="md:col-span-5">
                  <input
                    type="text"
                    placeholder="Additional note / specification (optional)"
                    value={req.description}
                    onChange={(e) => updateRequirement(idx, 'description', e.target.value)}
                    className="w-full rounded-xl bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-2xs">
                    <input
                      type="checkbox"
                      checked={req.isMandatory}
                      onChange={(e) => updateRequirement(idx, 'isMandatory', e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0A3A23]"
                    />
                    Mandatory
                  </label>
                  <button
                    type="button"
                    onClick={() => removeRequirement(idx)}
                    aria-label={`Remove document item ${idx + 1}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Application Assistance Steps */}
      <section className={sectionCardClass}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D9822B]">
              <ListChecks className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Application Assistance Steps (
                {steps.filter((s) => s.trim().length > 0).length})
              </h2>
              <p className="text-sm text-slate-600">
                {steps.some((s) => s.trim().length > 0)
                  ? 'Add or reorder workflow steps shown to applicants and lead checklists'
                  : 'No steps saved for this service yet — type Step 1 below or click + Add Step'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf7f1] px-4 py-2 text-sm font-semibold text-[#0A3A23] transition-colors hover:bg-[#dceee3]"
          >
            <Plus className="h-4 w-4" />
            Add Step
          </button>
        </div>

        {steps.length === 0 ? (
          <div className="rounded-xl bg-slate-50/90 px-4 py-6 text-center text-sm text-slate-600">
            No application steps added yet. Click &ldquo;Add Step&rdquo; to outline the process.
          </div>
        ) : (
          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2.5 rounded-xl bg-slate-50/90 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-white px-3 text-xs font-bold text-[#0A3A23] shadow-2xs">
                    Step {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => updateStep(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? 'e.g., Initial profile & eligibility consultation'
                        : idx === 1
                          ? 'e.g., Document checklist verification & translation review'
                          : 'Describe this step clearly...'
                    }
                    className="w-full rounded-xl bg-white px-3.5 py-2 text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
                  />
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  {steps.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        title="Move step up"
                        aria-label={`Move step ${idx + 1} up`}
                        className="rounded-lg bg-white p-2 text-slate-700 shadow-2xs transition-colors hover:bg-[#edf7f1] hover:text-[#0A3A23] disabled:opacity-35"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === steps.length - 1}
                        title="Move step down"
                        aria-label={`Move step ${idx + 1} down`}
                        className="rounded-lg bg-white p-2 text-slate-700 shadow-2xs transition-colors hover:bg-[#edf7f1] hover:text-[#0A3A23] disabled:opacity-35"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    aria-label={`Remove step ${idx + 1}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 6: Processing Time, Fees & Reference */}
      <section className={sectionCardClass}>
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf7f1] text-[#0A3A23]">
            <BadgeDollarSign className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Processing Timeline, Fees & Disclaimers
            </h2>
            <p className="text-sm text-slate-600">
              Indicative processing time, agency fee notes, and official reference links
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className={labelClass}>Estimated Processing Time</label>
              <input
                type="text"
                value={formData.estimatedProcessingTime}
                onChange={(e) =>
                  setFormData({ ...formData, estimatedProcessingTime: e.target.value })
                }
                placeholder="e.g., 4 - 8 Weeks (Indicative)"
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Agency Consultancy Fee</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.agencyServiceFee}
                onChange={(e) => setFormData({ ...formData, agencyServiceFee: e.target.value })}
                placeholder="e.g., 15000"
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Currency</label>
              <input
                type="text"
                maxLength={10}
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value.toUpperCase() })
                }
                className={`${fieldClass} uppercase`}
              />
            </div>

            <div>
              <label className={labelClass}>Government / Embassy Fee Note</label>
              <input
                type="text"
                value={formData.governmentFeeInfo}
                onChange={(e) => setFormData({ ...formData, governmentFeeInfo: e.target.value })}
                placeholder="Paid directly to embassy / VFS"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Compliance Disclaimer</label>
              <textarea
                rows={2}
                value={formData.disclaimer}
                onChange={(e) => setFormData({ ...formData, disclaimer: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Official Immigration Reference URL (Optional)</label>
              <input
                type="url"
                value={formData.informationSourceUrl}
                onChange={(e) => setFormData({ ...formData, informationSourceUrl: e.target.value })}
                placeholder="https://..."
                className={fieldClass}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Form Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200/80"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#0A3A23] px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0A3A23]/20 transition-all hover:bg-[#062416] disabled:opacity-50"
        >
          {loading ? 'Saving...' : initialData ? 'Update Visa Service' : 'Create Visa Service'}
        </button>
      </div>
    </form>
  );
}
