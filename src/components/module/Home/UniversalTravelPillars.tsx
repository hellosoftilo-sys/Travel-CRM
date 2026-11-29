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
 * Evergreen agency capabilities showcase displayed on the homepage regardless
 * of seasonal catalog changes.
 */
export function UniversalTravelPillars({
  hasPackages = false,
}: {
  hasPackages?: boolean;
}) {
  const pillars: TravelPillarItem[] = [
    {
      badge: 'Flight Desk',
      title: 'Domestic & International Air Ticketing',
      description:
        'Multi-airline fare comparison, route optimization, and responsive date-change or baggage assistance for leisure, student, and work travelers.',
      imageSrc: '/images/pillar-air-ticket.jpg',
      imageAlt: 'Commercial aircraft wing gliding above sunlit clouds at golden hour',
      highlights: [
        'Economy, business & group fare sourcing',
        'Verified e-ticket & PNR itinerary issue',
        'Transparent fare & reschedule rules',
      ],
      ctaLabel: 'Request Airfare Quote',
      href: '/contact',
      Icon: Plane,
    },
    {
      badge: 'Embassy & Migration',
      title: 'Global Work Permits & Visa Files',
      description:
        'Structured document checklists, embassy appointment guidance, and SOP/admission file review tailored to European work permits, student, and tourist visas.',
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
        'Custom family getaways, corporate retreats, and dedicated Makkah & Madinah Umrah assistance coordinated around your dates and comfort preferences.',
      imageSrc: '/images/pillar-holiday-study.jpg',
      imageAlt: 'Coastal holiday resort overlooking clear emerald water and golden beach',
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

  return (
    <section className="border-t border-gray-200/80 bg-[#FAF9F6] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#FEF3E2] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#BF6F1E]">
              Year-Round Travel Desk
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
              Everything Your Journey Needs Under One Roof
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
              Beyond seasonal packages, our dedicated specialists assist daily with air tickets, visa file preparation, and personalized travel quotations.
            </p>
          </div>
          <Link href="/contact" className="shrink-0">
            <Button variant="outline">
              Ask a Travel Specialist →
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pillars.map(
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
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#0A3A23]/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#062416]">
                  <Image
                    src={imageSrc}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062416]/80 via-[#062416]/15 to-transparent" />
                  <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#062416]/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7D29E] backdrop-blur-md">
                      <Icon className="h-3.5 w-3.5 text-[#D9822B]" />
                      {badge}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0A3A23] transition-colors group-hover:text-[#D9822B]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs text-gray-700">
                      {highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A3A23]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      href={href}
                      className="inline-flex w-full items-center justify-between rounded-xl border border-[#0A3A23]/20 bg-[#edf7f1]/70 px-4 py-2.5 text-xs font-bold text-[#0A3A23] transition-colors group-hover:border-[#0A3A23] group-hover:bg-[#0A3A23] group-hover:text-white"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 text-[#D9822B] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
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
