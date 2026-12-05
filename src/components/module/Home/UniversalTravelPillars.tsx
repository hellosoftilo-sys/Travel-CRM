import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Globe2,
  Plane,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TravelPillarItem {
  badge: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  highlights: string[];
  ctaLabel: string;
  href: string;
  Icon: typeof Plane;
}

/**
 * Editorial 1+2 bento showcase highlighting Softilo Fly's evergreen services.
 */
export function UniversalTravelPillars({
  hasPackages = false,
}: {
  hasPackages?: boolean;
}) {
  const featuredPillar: TravelPillarItem = {
    badge: 'Flight Desk',
    title: 'Domestic & International Air Ticketing',
    description:
      'Multi-airline fare comparison, smart layover routing, and responsive date-change or baggage guidance for holiday travelers, students, and overseas workers.',
    imageSrc: '/images/pillar-air-ticket.jpg',
    imageAlt: 'Commercial aircraft wing gliding above sunlit clouds at golden hour',
    highlights: [
      'Economy, business & group fare sourcing',
      'Verified e-ticket & PNR itinerary issue',
      'Transparent fare & reschedule rules',
    ],
    ctaLabel: 'Request Airfare Quote',
    href: '#air-ticket-check',
    Icon: Plane,
  };

  const secondaryPillars: TravelPillarItem[] = [
    {
      badge: 'Embassy & Migration',
      title: 'Global Work Permits & Visa Files',
      description:
        'Structured country checklists, embassy appointment prep, and SOP or admission support for European work permits, student, and tourist visas.',
      imageSrc: '/images/visa-hero-bg.jpg',
      imageAlt: 'International airport terminal lounge overlooking aircraft at twilight',
      highlights: [
        'Europe work permit & employer file checks',
        'University admission & student visa prep',
        'Clear government vs agency cost split',
      ],
      ctaLabel: 'Explore Visa Checklists',
      href: '/visa-services',
      Icon: Globe2,
    },
    {
      badge: 'Holidays & Sacred Travel',
      title: 'Curated Tours, Hajj & Umrah Plans',
      description:
        'Custom family getaways, corporate retreats, and dedicated Makkah & Madinah Umrah coordination designed around your preferred dates and hotels.',
      imageSrc: '/images/pillar-holiday-study.jpg',
      imageAlt: 'Coastal holiday resort overlooking clear water and warm sandy beach',
      highlights: [
        'Tailored hotel, transfer & guide plans',
        'Respectful Hajj & Umrah travel support',
        'Itemized proposals with zero surprises',
      ],
      ctaLabel: hasPackages ? 'Browse Live Packages' : 'Plan a Custom Trip',
      href: hasPackages ? '/packages' : '/contact',
      Icon: Compass,
    },
  ];

  const FeaturedIcon = featuredPillar.Icon;

  return (
    <section className="bg-[#F8F9FC] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#FFF7ED] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#B83B0A]">
              Year-Round Travel Desk
            </span>
            <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
              Four Core Travel Pillars, One Accountable Desk
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
              Every service is backed by written checklists, separated government and service fees, and live application tracking.
            </p>
          </div>
          <Link href="/contact" className="shrink-0">
            <Button variant="outline">
              Ask a Travel Specialist →
            </Button>
          </Link>
        </div>

        {/* Featured Horizontal Split Pillar */}
        <article className="group mb-6 grid grid-cols-1 overflow-hidden rounded-3xl border border-[#1E1B4B]/12 bg-white shadow-sm transition-all duration-300 hover:border-[#1E1B4B]/35 hover:shadow-xl lg:grid-cols-12">
          <div className="relative min-h-[240px] bg-[#110E33] lg:col-span-5 lg:min-h-[320px]">
            <Image
              src={featuredPillar.imageSrc}
              alt={featuredPillar.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#110E33]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74] backdrop-blur-md">
              <FeaturedIcon className="h-3.5 w-3.5 text-[#FB923C]" />
              {featuredPillar.badge}
            </span>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <h3 className="text-xl font-extrabold text-[#1E1B4B] transition-colors group-hover:text-[#D9480F] sm:text-2xl">
                {featuredPillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600 sm:text-base">
                {featuredPillar.description}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-gray-100 pt-5 sm:grid-cols-3">
                {featuredPillar.highlights.map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2 rounded-xl bg-[#F3F5FF] p-3 text-xs font-medium text-[#1E1B4B]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9480F]" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <Link
                href={featuredPillar.href}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E1B4B] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9480F] sm:text-sm"
              >
                <span>{featuredPillar.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="hidden text-xs font-medium text-gray-500 sm:inline">
                Dhaka (DAC) &amp; Chattogram (CGP) Departures
              </span>
            </div>
          </div>
        </article>

        {/* Secondary 2-Column Pillars */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {secondaryPillars.map(
            ({
              badge,
              title,
              description,
              imageSrc,
              imageAlt,
              highlights,
              ctaLabel,
              href,
              Icon,
            }) => (
              <article
                key={title}
                className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#1E1B4B]/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#110E33]">
                  <Image
                    src={imageSrc}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#110E33]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74] backdrop-blur-md">
                      <Icon className="h-3.5 w-3.5 text-[#FB923C]" />
                      {badge}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1E1B4B] transition-colors group-hover:text-[#D9480F]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs text-gray-700">
                      {highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E1B4B]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      href={href}
                      className="inline-flex w-full items-center justify-between rounded-xl border border-[#1E1B4B]/20 bg-[#EEF2FF]/70 px-4 py-2.5 text-xs font-bold text-[#1E1B4B] transition-colors group-hover:border-[#1E1B4B] group-hover:bg-[#1E1B4B] group-hover:text-white"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 text-[#D9480F] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                    </Link>
                  </div>
                </div>
              </article>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
