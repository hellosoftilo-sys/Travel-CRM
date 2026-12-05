'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Check,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Loader2,
  Save,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Country, CountryCoverageStatus } from '@/types/api';
import {
  createCountryAction,
  updateCountryAction,
} from '@/services/visa/visa.service';
import { ImageDropzoneField } from '@/components/shared/ImageDropzoneField';
import { CountryCoverageBadge } from '@/components/module/visa/VisaStatusBadges';

interface CountryFormProps {
  initialData?: Country;
}

const COVERAGE_OPTIONS: Array<{
  value: CountryCoverageStatus;
  label: string;
  hint: string;
  dotClass: string;
}> = [
  {
    value: 'ACTIVE',
    label: 'Active',
    hint: 'Actively offering visa & immigration services',
    dotClass: 'bg-emerald-500',
  },
  {
    value: 'LIMITED',
    label: 'Limited',
    hint: 'Open for selected visa categories only',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'PAUSED',
    label: 'Paused',
    hint: 'Temporarily not accepting new files',
    dotClass: 'bg-rose-500',
  },
  {
    value: 'ARCHIVED',
    label: 'Archived',
    hint: 'Hidden from the public website',
    dotClass: 'bg-slate-400',
  },
];

export default function CountryForm({ initialData }: CountryFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData));

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    isoCode: initialData?.isoCode || '',
    slug: initialData?.slug || '',
    coverImageUrl: initialData?.coverImageUrl || '',
    shortIntro: initialData?.shortIntro || '',
    detailedDescription: initialData?.detailedDescription || '',
    coverageStatus: (initialData?.coverageStatus ||
      'ACTIVE') as CountryCoverageStatus,
    isFeatured: initialData?.isFeatured ?? false,
  });

  const handleNameChange = (name: string) => {
    const autoSlug = !slugTouched
      ? name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
      : formData.slug;
    setFormData((prev) => ({ ...prev, name, slug: autoSlug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name: formData.name.trim(),
      isoCode: formData.isoCode.trim().toUpperCase(),
      slug: formData.slug.trim().toLowerCase(),
      coverImageUrl: formData.coverImageUrl.trim(),
      shortIntro: formData.shortIntro.trim(),
      detailedDescription: formData.detailedDescription.trim(),
      coverageStatus: formData.coverageStatus,
      isFeatured: formData.isFeatured,
    };

    const res = initialData
      ? await updateCountryAction(initialData.id, payload)
      : await createCountryAction(payload);

    setLoading(false);

    if (!res.success) {
      setError(res.message || 'Failed to save country');
      return;
    }

    router.push('/dashboard/visa-immigration/countries');
    router.refresh();
  };

  const previewName = formData.name.trim() || 'Destination Country';
  const previewIso = formData.isoCode.trim().toUpperCase() || 'ISO';
  const previewIntro =
    formData.shortIntro.trim() ||
    'Your concise country summary will appear here on public destination cards.';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 shadow-2xs">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Left Main Form Column */}
        <div className="space-y-6 xl:col-span-8">
          {/* Section 1: Basic Identity */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-[#F8F9FC] px-6 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1E1B4B]">
                <Globe className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#1E1B4B]">
                  Destination Identity
                </h2>
                <p className="text-xs text-slate-500">
                  Core country name, ISO code, and public URL slug.
                </p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Country Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g., Albania, Romania, India"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#1E1B4B] focus:ring-2 focus:ring-[#1E1B4B]/15 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    ISO Code (2-3 chars) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={3}
                    value={formData.isoCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isoCode: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="ALB"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm font-semibold uppercase text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 transition focus:border-[#1E1B4B] focus:ring-2 focus:ring-[#1E1B4B]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Public URL Slug <span className="text-rose-500">*</span>
                </label>
                <div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white transition focus-within:border-[#1E1B4B] focus-within:ring-2 focus-within:ring-[#1E1B4B]/15">
                  <span className="hidden items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-500 sm:inline-flex">
                    /visa-services/
                  </span>
                  <input
                    type="text"
                    required
                    pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                    value={formData.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase(),
                      });
                    }}
                    placeholder="albania"
                    className="h-11 flex-1 bg-transparent px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Lowercase letters, numbers, and hyphens only. Auto-generated from the country name.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Cover Photo */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-[#F8F9FC] px-6 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#B83B0A]">
                <ImageIcon className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#1E1B4B]">
                  Destination Cover Photo
                </h2>
                <p className="text-xs text-slate-500">
                  Landscape image shown on public destination cards and headers.
                </p>
              </div>
            </div>

            <div className="p-6">
              <ImageDropzoneField
                label="Upload or Paste Cover Image"
                value={formData.coverImageUrl}
                onChange={(nextUrl) =>
                  setFormData((prev) => ({ ...prev, coverImageUrl: nextUrl }))
                }
                onUploadingChange={setUploadingImage}
              />
            </div>
          </section>

          {/* Section 3: Public Overview & Consultancy Details */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-[#F8F9FC] px-6 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1E1B4B]">
                <FileText className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#1E1B4B]">
                  Public Overview &amp; Consultancy Scope
                </h2>
                <p className="text-xs text-slate-500">
                  Clear summary and guidance displayed to applicants viewing this country.
                </p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Short Introduction
                  </label>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    {formData.shortIntro.length}/500
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={500}
                  value={formData.shortIntro}
                  onChange={(e) =>
                    setFormData({ ...formData, shortIntro: e.target.value })
                  }
                  placeholder="Concise summary of Softilo Fly's visa assistance for this country..."
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#1E1B4B] focus:ring-2 focus:ring-[#1E1B4B]/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Detailed Country &amp; Service Overview
                </label>
                <textarea
                  rows={5}
                  value={formData.detailedDescription}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      detailedDescription: e.target.value,
                    })
                  }
                  placeholder="Provide transparent information about agency consultancy scope, documentation support, and embassy submission norms..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-[#1E1B4B] focus:ring-2 focus:ring-[#1E1B4B]/15 focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Publishing Controls + Live Preview */}
        <div className="space-y-6 xl:sticky xl:top-6 xl:col-span-4">
          {/* Publishing & Visibility */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-[#F8F9FC] px-5 py-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1E1B4B]">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#1E1B4B]">
                  Publishing &amp; Visibility
                </h2>
                <p className="text-[11px] text-slate-500">
                  Control availability status and homepage featuring.
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5">
              {/* Coverage Status Visual Selector */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Agency Coverage Status
                </label>
                <div className="space-y-2">
                  {COVERAGE_OPTIONS.map((option) => {
                    const selected = formData.coverageStatus === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            coverageStatus: option.value,
                          })
                        }
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                          selected
                            ? 'border-[#1E1B4B] bg-[#EEF2FF]/70 ring-1 ring-[#1E1B4B]/20'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${option.dotClass}`}
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {option.label}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {option.hint}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E1B4B] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Featured Switch */}
              <div className="rounded-xl border border-slate-200/90 bg-[#F8F9FC] p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D9480F]" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        Featured Destination
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                        Highlight on the public Visa &amp; Immigration page.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.isFeatured}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        isFeatured: !formData.isFeatured,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      formData.isFeatured ? 'bg-[#1E1B4B]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        formData.isFeatured ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Live Public Card Preview */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8F9FC] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#1E1B4B]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                  Live Card Preview
                </h2>
              </div>
              {formData.isFeatured && (
                <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[10px] font-bold text-[#B83B0A]">
                  Featured
                </span>
              )}
            </div>

            <div className="p-4">
              <div className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#110E33] via-[#1E1B4B] to-[#312E81]">
                  {formData.coverImageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={formData.coverImageUrl}
                      alt={`${previewName} cover preview`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#FDBA74_1px,transparent_1px)] [background-size:16px_16px]" />
                      <span className="font-serif text-3xl font-extrabold tracking-widest text-white/25 uppercase select-none">
                        {previewIso}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110E33]/80 via-[#110E33]/15 to-transparent" />
                  <div className="absolute top-2.5 right-2.5 rounded-full bg-white/95 p-0.5 shadow-xs">
                    <CountryCoverageBadge status={formData.coverageStatus} />
                  </div>
                  <div className="absolute bottom-2.5 left-2.5">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-[#110E33]/75 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                      <span>{previewIso}</span>
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <p className="truncate text-base font-extrabold text-[#1E1B4B]">
                    {previewName}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                    {previewIntro}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 bg-[#F8F9FC] px-4 py-2.5 text-[11px] font-bold">
                  <span className="font-medium text-gray-500">
                    /{formData.slug || 'country-slug'}
                  </span>
                  <span className="text-[#D9480F]">View Checklist →</span>
                </div>
              </div>
            </div>
          </section>

          {/* Submit Action Card */}
          <div className="flex flex-col gap-2.5 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4 shadow-xs sm:flex-row xl:flex-col">
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1E1B4B] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#110E33] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingImage || loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4 text-[#FDBA74]" />
              )}
              <span>
                {uploadingImage
                  ? 'Uploading Photo...'
                  : loading
                    ? 'Saving Country...'
                    : initialData
                      ? 'Update Destination Country'
                      : 'Create Destination Country'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
