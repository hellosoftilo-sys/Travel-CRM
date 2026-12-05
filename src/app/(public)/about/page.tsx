import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  GraduationCap,
  Landmark,
  MapPin,
  MessageSquare,
  Palmtree,
  PhoneCall,
  Quote,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { brandConfig, SECTOR_CATALOG } from '@/config/brand.config';
import { publicContentConfig } from '@/config/public-content.config';
import { getLiveBrandInfo } from '@/services/settings/settings.service';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/shared/JsonLd';
import { ConsultationCtaBanner } from '@/components/module/Home/ConsultationCtaBanner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getLiveBrandInfo();
  return buildPageMetadata({
    title: 'About Us',
    description: `Learn about ${brand.agencyName}, meet our founder and leadership, and discover our transparent approach to air ticketing, holiday tours, Hajj & Umrah, student visas, and work permits in ${brand.cityLabel}, Bangladesh.`,
    path: '/about',
    ogImage: '/images/pillar-air-ticket.jpg',
    siteName: brand.agencyName,
    keywords: [
      `About ${brand.agencyName}`,
      `${brand.agencyName} Owner`,
      `Trusted Travel Agency in ${brand.cityLabel}`,
      'Travel Agency Bangladesh About Us',
      'Hajj Umrah and Visa Consultancy Bangladesh',
    ],
  });
}

const SERVICE_VERTICALS = [
  {
    key: 'TOUR' as const,
    href: '/packages?category=TOUR',
    Icon: Palmtree,
    accent: 'bg-[#EEF2FF] text-[#1E1B4B]',
  },
  {
    key: 'HAJJ_UMRAH' as const,
    href: '/packages?category=HAJJ_UMRAH',
    Icon: Landmark,
    accent: 'bg-[#FFF7ED] text-[#B83B0A]',
  },
  {
    key: 'STUDENT_VISA' as const,
    href: '/visa-services?category=STUDENT_VISA',
    Icon: GraduationCap,
    accent: 'bg-[#EEF2FF] text-[#1E1B4B]',
  },
  {
    key: 'WORK_PERMIT' as const,
    href: '/visa-services?category=WORK_PERMIT',
    Icon: Briefcase,
    accent: 'bg-[#FFF7ED] text-[#B83B0A]',
  },
];

export default async function AboutUsPage() {
  const brand = await getLiveBrandInfo();
  const { about, stats } = publicContentConfig;
  const { owner } = about;

  const cleanPhone = brand.phone.replace(/\s+/g, '');
  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  return (
    <div className="bg-[#F8F9FC]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ])}
      />

      {/* Compact Photographic About Banner */}
      <section className="relative overflow-hidden border-b border-[#110E33] bg-[#110E33] pt-7 pb-12 text-white sm:pt-9 sm:pb-14">
        <Image
          src="/images/pillar-air-ticket.jpg"
          alt={`Aircraft wing flying above golden clouds representing ${brand.agencyName}`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Directional Indigo Scrims for Sharp Readability while Preserving Right-Side Flight Scene */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#110E33]/95 via-[#1E1B4B]/80 to-[#110E33]/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110E33]/80 via-transparent to-[#110E33]/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="transition hover:text-[#FDBA74]">
              Home
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-[#FDBA74]">About Us</span>
          </nav>

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FDBA74]/35 bg-[#110E33]/65 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74] backdrop-blur-md">
              <Building2 className="h-3 w-3 text-[#D9480F]" />
              <span>About {brand.agencyName}</span>
            </div>

            <h1 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-xs sm:text-4xl">
              Honest Guidance for{' '}
              <span className="text-[#FDBA74]">Every Journey Ahead</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {about.heroSubtitle}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link href="/contact">
                <Button variant="gold" size="sm" className="h-9 px-4">
                  <span>Speak With Our Desk</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href="#owner-introduction"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/25 bg-[#110E33]/55 px-4 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#110E33]"
              >
                <span>Meet the Owner</span>
              </a>
              <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#110E33]/55 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-xs sm:inline-flex">
                <MapPin className="h-3 w-3 shrink-0 text-[#D9480F]" />
                <span>
                  {brand.shortLocation} • Est. {brandConfig.establishedYear}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Elevated Stats Strip */}
      <div className="relative z-20 mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-gray-200/90 bg-white p-4 shadow-lg sm:grid-cols-4 sm:gap-4 sm:p-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-100 bg-[#F8F9FC] px-4 py-3 transition hover:border-[#1E1B4B]/25"
            >
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums sm:text-2xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-gray-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Owner Introduction Section */}
      <section
        id="owner-introduction"
        className="scroll-mt-24 border-b border-gray-200/80 bg-white pt-12 pb-14 sm:pt-14 sm:pb-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Owner Portrait / Identity Card */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-[#1E1B4B]/15 bg-[#F3F5FF] p-3 shadow-lg lg:max-w-none">
                <div
                  className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl ${
                    owner.imageUrl
                      ? 'bg-white'
                      : 'bg-gradient-to-br from-[#110E33] via-[#1E1B4B] to-[#312E81]'
                  }`}
                >
                  {owner.imageUrl ? (
                    <Image
                      src={owner.imageUrl}
                      alt={`${owner.name} — ${owner.role}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-center p-8 text-center text-white">
                      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#D9480F]/25 blur-2xl" />
                      <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-indigo-400/15 blur-2xl" />
                      <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />

                      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#FDBA74]/50 bg-white/10 shadow-xl ring-8 ring-white/5 backdrop-blur-xs">
                        <span className="font-serif text-4xl font-extrabold tracking-wide text-[#FDBA74]">
                          {owner.initials || brand.initials}
                        </span>
                      </div>

                      <div className="relative mt-6 space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDBA74]/35 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74]">
                          <Award className="h-3.5 w-3.5 text-[#D9480F]" />
                          Leadership Profile
                        </span>
                        <p className="pt-1 font-serif text-2xl font-extrabold text-white">
                          {owner.name}
                        </p>
                        <p className="text-xs font-medium text-slate-200">
                          {owner.role}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Bottom Nameplate Overlay */}
                  <div className="absolute right-3 bottom-3 left-3 rounded-2xl border border-white/20 bg-[#110E33]/85 p-4 text-white shadow-lg backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-white">
                          {owner.name}
                        </p>
                        <p className="truncate text-xs text-[#FDBA74]">
                          {owner.role}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9480F] text-white shadow-xs">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Contact Bar Under Portrait */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#1E1B4B]/15 bg-white px-3 py-2.5 text-xs font-bold text-[#1E1B4B] transition hover:border-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-white"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#D9480F]" />
                    <span>Call Office Desk</span>
                  </a>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      `Hello ${brand.agencyName}, I would like to connect regarding travel or visa consultation.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#1E1B4B] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9480F]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#FDBA74]" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Owner Story, Quote & Commitments */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#B83B0A]">
                <Award className="h-3.5 w-3.5 text-[#D9480F]" />
                {owner.badge}
              </span>

              <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-4xl">
                {owner.sectionTitle}
              </h2>

              <p className="mt-2 text-sm font-semibold text-gray-600">
                {owner.name} — {owner.role}
              </p>

              {/* Pull Quote */}
              <blockquote className="relative mt-6 rounded-2xl border border-[#FDBA74]/80 bg-[#FFFAF6] p-6 shadow-2xs">
                <Quote className="mb-2 h-7 w-7 text-[#D9480F]/70" />
                <p className="font-serif text-base font-semibold italic leading-relaxed text-[#1E1B4B] sm:text-lg">
                  &ldquo;{owner.quote}&rdquo;
                </p>
              </blockquote>

              {/* Bio Paragraphs */}
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-gray-600 sm:text-base">
                {owner.bio.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Leadership Commitments */}
              <div className="mt-7 border-t border-gray-100 pt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Our Leadership Commitments
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {owner.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-[#F8F9FC] px-4 py-3 text-xs font-bold text-[#1E1B4B] sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D9480F]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signature & CTA */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-[#F3F5FF] px-5 py-4">
                <div>
                  <p className="font-serif text-lg font-extrabold text-[#1E1B4B]">
                    {owner.name}
                  </p>
                  <p className="text-xs font-medium text-gray-600">
                    {brand.agencyName} • {brand.cityLabel}, Bangladesh
                  </p>
                </div>
                <Link href="/contact">
                  <Button variant="gold" size="sm">
                    <span>Schedule a Consultation</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision & Core Values */}
      <section className="border-b border-gray-200/80 bg-[#F3F5FF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="inline-block rounded-full border border-[#1E1B4B]/20 bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
              Mission &amp; Values
            </span>
            <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
              How We Work for Every Traveler
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#1E1B4B]/15 bg-[#110E33] p-7 text-white shadow-lg sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#FDBA74] ring-1 ring-white/15">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-extrabold text-white sm:text-2xl">
                Our Mission
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {about.mission}
              </p>
            </div>

            <div className="rounded-3xl border border-[#1E1B4B]/15 bg-white p-7 shadow-sm sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FDBA74] bg-[#FFF7ED] text-[#B83B0A]">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-extrabold text-[#1E1B4B] sm:text-2xl">
                Our Vision
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">
                {about.vision}
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((val, idx) => (
              <Card
                key={val.title}
                className="group relative overflow-hidden border-gray-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1E1B4B]/40 hover:shadow-lg"
              >
                <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#1E1B4B] to-[#D9480F] opacity-0 transition-opacity group-hover:opacity-100" />
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#FDBA74] bg-[#FFF7ED] text-xs font-extrabold text-[#B83B0A] transition-colors group-hover:bg-[#D9480F] group-hover:text-white">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#1E1B4B]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {val.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Core Service Verticals */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                <Compass className="h-3.5 w-3.5 text-[#D9480F]" />
                Our Core Services
              </span>
              <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                Complete Travel &amp; Immigration Support
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Every service vertical is backed by itemized official quotations
                and live online tracking from inquiry to departure.
              </p>
            </div>
            <Link href="/visa-services" className="shrink-0">
              <Button variant="outline">Explore All Services →</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_VERTICALS.map(({ key, href, Icon, accent }) => {
              const sector = SECTOR_CATALOG[key];
              return (
                <Link key={key} href={href} className="group block h-full">
                  <Card className="flex h-full flex-col justify-between border-gray-200/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1E1B4B]/40 hover:shadow-lg">
                    <div>
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-[#1E1B4B] transition-colors group-hover:text-[#D9480F]">
                        {sector.label}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        {sector.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B4B] group-hover:text-[#D9480F]">
                      <span>Explore {sector.shortLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <ConsultationCtaBanner />
    </div>
  );
}
