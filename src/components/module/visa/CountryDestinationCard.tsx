import Image from 'next/image';
import Link from 'next/link';
import {
  CountryCoverageBadge,
  VisaCategoryBadge,
} from '@/components/module/visa/VisaStatusBadges';
import { Country, VisaService } from '@/types/api';

function canUseNextImage(url: string): boolean {
  return url.startsWith('/') || url.startsWith('https://res.cloudinary.com/');
}

interface CountryDestinationCardProps {
  country: Country;
  showCategories?: boolean;
  ctaLabel?: string;
}

/**
 * Shared public card showcasing a destination country with its uploaded cover
 * photo, coverage badge, visa program count, and optional category pills.
 */
export function CountryDestinationCard({
  country,
  showCategories = false,
  ctaLabel = 'View Checklist →',
}: CountryDestinationCardProps) {
  const svcCount = country.visaServices?.length || 0;
  const coverUrl = country.coverImageUrl?.trim() || '';

  return (
    <Link
      href={`/visa-services/${country.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#1E1B4B]/50 hover:shadow-xl"
    >
      {/* Top Visual Cover Photo or Classy Gradient Fallback */}
      <div>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#110E33] via-[#1E1B4B] to-[#312E81]">
          {coverUrl ? (
            canUseNextImage(coverUrl) ? (
              <Image
                src={coverUrl}
                alt={`${country.name} destination cover`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={coverUrl}
                alt={`${country.name} destination cover`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )
          ) : (
            <div className="relative flex h-full w-full items-center justify-center">
              <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#FDBA74_1px,transparent_1px)] [background-size:18px_18px]" />
              <span className="font-serif text-4xl font-extrabold tracking-widest text-white/20 uppercase select-none">
                {country.isoCode || country.name.slice(0, 3)}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110E33]/80 via-[#110E33]/15 to-transparent" />

          {/* Floating Status Pill Top-Right */}
          <div className="absolute top-3 right-3">
            <div className="rounded-full bg-white/95 p-0.5 shadow-sm backdrop-blur-xs">
              <CountryCoverageBadge status={country.coverageStatus} />
            </div>
          </div>

          {/* Floating ISO / Flag Bottom-Left */}
          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#110E33]/75 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
              {country.flagEmoji && <span>{country.flagEmoji}</span>}
              <span>{country.isoCode || country.name.slice(0, 2)}</span>
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          <h3 className="truncate text-lg font-extrabold text-[#1E1B4B] transition-colors group-hover:text-[#D9480F]">
            {country.name}
          </h3>
          {country.shortIntro && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
              {country.shortIntro}
            </p>
          )}

          {showCategories && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {country.visaServices && country.visaServices.length > 0 ? (
                country.visaServices.map((svc: VisaService) => (
                  <VisaCategoryBadge
                    key={svc.id}
                    category={svc.category}
                    customLabel={svc.customCategoryLabel}
                  />
                ))
              ) : (
                <span className="text-xs text-gray-400">
                  No published visa services yet
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Strip */}
      <div className="flex items-center justify-between border-t border-gray-100 bg-[#F8F9FC]/70 px-5 py-3.5 text-xs font-bold text-[#1E1B4B]">
        <span className="font-medium text-gray-600">
          {svcCount} Visa Program{svcCount === 1 ? '' : 's'} Available
        </span>
        <span className="inline-flex items-center gap-1 text-[#D9480F] transition-transform group-hover:translate-x-0.5">
          {ctaLabel}
        </span>
      </div>
    </Link>
  );
}
