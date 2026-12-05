import Link from 'next/link';
import {
  AgencyServiceStatusBadge,
  VisaCategoryBadge,
} from '@/components/module/visa/VisaStatusBadges';
import { VisaService } from '@/types/api';

/**
 * Shared public card displaying a published visa service summary, total cost,
 * processing estimate, and link to its document checklist & inquiry page.
 */
export function VisaServiceCard({ service }: { service: VisaService }) {
  const detailHref = service.country?.slug
    ? `/visa-services/${service.country.slug}/${service.slug}`
    : '/visa-services';

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#1E1B4B]/50 hover:shadow-xl">
      <div className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 items-center rounded-md border border-[#1E1B4B]/15 bg-[#EEF2FF] px-2 font-mono text-[11px] font-bold text-[#1E1B4B]">
              {service.country?.isoCode || 'GLB'}
            </span>
            {service.country?.name && (
              <span className="text-sm font-bold text-gray-800">
                {service.country.name}
              </span>
            )}
            <VisaCategoryBadge
              category={service.category}
              customLabel={service.customCategoryLabel}
            />
          </div>
          <AgencyServiceStatusBadge status={service.serviceStatus} />
        </div>

        <h3 className="mt-3.5 text-lg font-extrabold text-[#1E1B4B] transition-colors group-hover:text-[#D9480F]">
          {service.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-600">
          {service.shortDescription}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-[#F8F9FC] p-3.5 text-xs">
          <div>
            <span className="text-[11px] text-gray-500">Indicative Processing</span>
            <p className="mt-0.5 font-bold text-gray-900">
              {service.estimatedProcessingTime || 'Varies by Embassy'}
            </p>
          </div>
          <div>
            <span className="text-[11px] text-gray-500">Total Cost</span>
            <p className="mt-0.5 font-extrabold text-[#1E1B4B] tabular-nums">
              {service.agencyServiceFee
                ? `${service.currency} ${Number(service.agencyServiceFee).toLocaleString()}`
                : 'Contact for Quote'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 bg-[#F8F9FC]/80 px-6 py-4">
        <span className="text-xs font-semibold text-gray-600">
          {service.requirements?.length || 0} Checklist Items
        </span>
        <Link
          href={detailHref}
          className="rounded-xl bg-[#D9480F] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#B83B0A]"
        >
          View Checklist &amp; Apply →
        </Link>
      </div>
    </div>
  );
}
