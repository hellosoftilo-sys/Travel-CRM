import type { Metadata } from 'next';
import Link from 'next/link';
import { getActivePublicPackages } from '@/services/packages/packages.service';
import {
  getPublicCountriesAction,
  getPublicVisaServicesAction,
} from '@/services/visa/visa.service';
import { getLiveBrandInfo } from '@/services/settings/settings.service';
import {
  buildFaqJsonLd,
  buildItemListJsonLd,
  buildPageMetadata,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/JsonLd';
import { publicContentConfig } from '@/config/public-content.config';
import { HeroSection } from '@/components/module/Home/HeroSection';
import { FeaturesSection } from '@/components/module/Home/FeaturesSection';
import { UniversalTravelPillars } from '@/components/module/Home/UniversalTravelPillars';
import { ConsultationCtaBanner } from '@/components/module/Home/ConsultationCtaBanner';
import { PackagePreviewCard } from '@/components/common/PackagePreviewCard';
import { VisaServiceCard } from '@/components/module/visa/VisaServiceCard';
import { CountryCoverageBadge } from '@/components/module/visa/VisaStatusBadges';
import { Button } from '@/components/ui/button';
import { Country, VisaService } from '@/types/api';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getLiveBrandInfo();
  return buildPageMetadata({
    title: brand.agencyName,
    absoluteTitle: `${brand.agencyName} — Best Travel Agency in Bangladesh | Air Tickets, Tours & Visas`,
    description: `${brand.agencyName} is a trusted & leading travel agency in Bangladesh for International Air Ticket Booking, Holiday Tour Packages, VIP Hajj & Umrah, Europe Work Permits, and Student Visas. Office: ${brand.address}. Call ${brand.phone}.`,
    path: '/',
    siteName: brand.agencyName,
  });
}

export default async function PublicHomePage() {
  const [activePackages, featuredVisasRes, countriesRes] = await Promise.all([
    getActivePublicPackages(),
    getPublicVisaServicesAction({ isFeatured: true, limit: 6 }),
    getPublicCountriesAction({ limit: 6 }),
  ]);

  const packages = activePackages.slice(0, 6);
  const featuredVisas = (featuredVisasRes?.data || []).slice(0, 6);
  const countries = countriesRes?.data || [];

  return (
    <div>
      <JsonLd data={buildFaqJsonLd(publicContentConfig.faqs)} />
      {packages.length > 0 && (
        <JsonLd
          data={buildItemListJsonLd(
            'Featured Tour & Hajj Packages',
            packages.map((pkg) => ({
              name: pkg.title,
              path: `/packages/${pkg.id}`,
              description: `${pkg.durationDays} Days in ${pkg.destination}`,
            })),
          )}
        />
      )}
      {featuredVisas.length > 0 && (
        <JsonLd
          data={buildItemListJsonLd(
            'Featured Visa Services',
            featuredVisas.map((svc: VisaService) => ({
              name: svc.title,
              path: svc.country?.slug
                ? `/visa-services/${svc.country.slug}/${svc.slug}`
                : '/visa-services',
              description: svc.shortDescription,
            })),
          )}
        />
      )}
      <HeroSection />

      {/* Featured Tour & Hajj Packages */}
      {packages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-[#FEF3E2] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#BF6F1E]">
                Curated Journeys
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
                Featured Tour &amp; Hajj Packages
              </h2>
            </div>
            <Link href="/packages">
              <Button variant="outline">View All Packages →</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackagePreviewCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Visa Services */}
      {featuredVisas.length > 0 && (
        <section
          className={`bg-white py-16 ${
            packages.length > 0 ? 'border-t border-gray-200/80' : ''
          }`}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full bg-[#edf7f1] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0A3A23]">
                  Featured Programs
                </span>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
                  Featured Visa Services
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Verified document checklists, indicative processing timelines, and dedicated consultation.
                </p>
              </div>
              <Link href="/visa-services">
                <Button variant="outline">All Visa Programs →</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredVisas.map((service: VisaService) => (
                <VisaServiceCard key={service.id} service={service} />
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Link href="/visa-services">
                <Button variant="gold" size="lg">
                  See Available Visa →
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Popular Visa & Immigration Destinations Preview */}
      {countries.length > 0 && (
        <section className="border-t border-gray-200/80 bg-[#F0F7F3] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full border border-[#0A3A23]/20 bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0A3A23]">
                  Visa Checklists
                </span>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
                  Popular Visa Destinations
                </h2>
              </div>
              <Link href="/visa-services">
                <Button variant="outline">All Countries →</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {countries.map((country: Country) => {
                const svcCount = country.visaServices?.length || 0;
                return (
                  <Link
                    key={country.id}
                    href={`/visa-services/${country.slug}`}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#0A3A23]/50 hover:shadow-lg"
                  >
                    <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#0A3A23] to-[#D9822B] opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0A3A23]/15 bg-[#edf7f1] text-xs font-extrabold uppercase text-[#0A3A23] transition-colors group-hover:bg-[#0A3A23] group-hover:text-white">
                          {country.isoCode || country.name.slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-[#0A3A23] group-hover:text-[#D9822B]">
                            {country.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {svcCount} Visa Program{svcCount === 1 ? '' : 's'} Available
                          </p>
                        </div>
                      </div>
                      <CountryCoverageBadge status={country.coverageStatus} />
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs font-bold text-[#0A3A23]">
                      <span className="text-gray-500 font-medium">
                        {country.isoCode ? `ISO • ${country.isoCode}` : 'Document Guide'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#D9822B] transition-transform group-hover:translate-x-0.5">
                        View Checklist →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <UniversalTravelPillars hasPackages={packages.length > 0} />

      <FeaturesSection />

      <ConsultationCtaBanner />
    </div>
  );
}
