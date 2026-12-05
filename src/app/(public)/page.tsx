import type { Metadata } from 'next';
import Link from 'next/link';
import { getActivePublicPackages } from '@/services/packages/packages.service';
import { getPublicCountriesAction } from '@/services/visa/visa.service';
import { getLiveBrandInfo } from '@/services/settings/settings.service';
import {
  buildFaqJsonLd,
  buildItemListJsonLd,
  buildPageMetadata,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/JsonLd';
import { publicContentConfig } from '@/config/public-content.config';
import { HeroSection } from '@/components/module/Home/HeroSection';
import { AirTicketCheckSection } from '@/components/module/Home/AirTicketCheckSection';
import { FeaturesSection } from '@/components/module/Home/FeaturesSection';
import { UniversalTravelPillars } from '@/components/module/Home/UniversalTravelPillars';
import { ConsultationCtaBanner } from '@/components/module/Home/ConsultationCtaBanner';
import { PackagePreviewCard } from '@/components/common/PackagePreviewCard';
import { CountryDestinationCard } from '@/components/module/visa/CountryDestinationCard';
import { Button } from '@/components/ui/button';
import { Country } from '@/types/api';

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
  const [activePackages, countriesRes] = await Promise.all([
    getActivePublicPackages(),
    getPublicCountriesAction({ limit: 6 }),
  ]);

  const packages = activePackages.slice(0, 6);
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
      <HeroSection />

      <UniversalTravelPillars hasPackages={packages.length > 0} />

      <AirTicketCheckSection />

      {/* Featured Tour & Hajj Packages */}
      {packages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 border-l-4 border-[#D9480F] pl-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-[#FFF7ED] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#B83B0A]">
                Curated Journeys
              </span>
              <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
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

      {/* Popular Visa & Immigration Destinations Preview */}
      {countries.length > 0 && (
        <section className="border-t border-gray-200/80 bg-[#F3F5FF] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 border-l-4 border-[#1E1B4B] pl-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full border border-[#1E1B4B]/20 bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                  Visa Checklists
                </span>
                <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                  Popular Visa Destinations
                </h2>
              </div>
              <Link href="/visa-services">
                <Button variant="outline">Explore All Countries →</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {countries.map((country: Country) => (
                <CountryDestinationCard
                  key={country.id}
                  country={country}
                  ctaLabel="View Checklist →"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <FeaturesSection />

      <ConsultationCtaBanner />
    </div>
  );
}
