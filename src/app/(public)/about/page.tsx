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
    accent: 'bg-[#edf7f1] text-[#0A3A23]',
  },
  {
    key: 'HAJJ_UMRAH' as const,
    href: '/packages?category=HAJJ_UMRAH',
    Icon: Landmark,
    accent: 'bg-[#FEF3E2] text-[#BF6F1E]',
  },
  {
    key: 'STUDENT_VISA' as const,
    href: '/visa-services?category=STUDENT_VISA',
    Icon: GraduationCap,
    accent: 'bg-[#edf7f1] text-[#0A3A23]',
  },
  {
    key: 'WORK_PERMIT' as const,
    href: '/visa-services?category=WORK_PERMIT',
    Icon: Briefcase,
    accent: 'bg-[#FEF3E2] text-[#BF6F1E]',
  },
];

export default async function AboutUsPage() {
  const brand = await getLiveBrandInfo();
  const { about, stats } = publicContentConfig;
  const { owner } = about;

  const cleanPhone = brand.phone.replace(/\s+/g, '');
  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  return (
    <div className="bg-[#F9FAFB]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ])}
      />

      {/* Compact Photographic About Banner */}
      <section className="relative overflow-hidden border-b border-[#062416] bg-[#062416] pt-7 pb-12 text-white sm:pt-9 sm:pb-14">
        <Image
          src="/images/pillar-air-ticket.jpg"
          alt="Aircraft wing flying above golden clouds representing Daily Fly Travel & Tours"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Directional Emerald Scrims for Sharp Readability while Preserving Right-Side Flight Scene */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#062416]/95 via-[#0A3A23]/80 to-[#062416]/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062416]/80 via-transparent to-[#062416]/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="transition hover:text-[#F7D29E]">
              Home
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-[#F7D29E]">About Us</span>
          </nav>

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F7D29E]/35 bg-[#062416]/65 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7D29E] backdrop-blur-md">
              <Building2 className="h-3 w-3 text-[#D9822B]" />
              <span>About {brand.agencyName}</span>
            </div>

            <h1 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-xs sm:text-4xl">
              Honest Guidance for{' '}
              <span className="text-[#F7D29E]">Every Journey Ahead</span>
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
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/25 bg-[#062416]/55 px-4 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#062416]"
              >
                <span>Meet the Owner</span>
              </a>
              <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#062416]/55 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-xs sm:inline-flex">
                <MapPin className="h-3 w-3 shrink-0 text-[#D9822B]" />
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
              className="rounded-xl border border-gray-100 bg-[#F9FAFB] px-4 py-3 transition hover:border-[#0A3A23]/25"
            >
              <p className="text-xl font-extrabold text-[#0A3A23] tabular-nums sm:text-2xl">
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
              <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-[#0A3A23]/15 bg-[#F0F7F3] p-3 shadow-lg lg:max-w-none">
                <div
                  className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl ${
                    owner.imageUrl
                      ? 'bg-white'
                      : 'bg-gradient-to-br from-[#062416] via-[#0A3A23] to-[#135433]'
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
                      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#D9822B]/25 blur-2xl" />
                      <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-emerald-300/15 blur-2xl" />
                      <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />

                      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#F7D29E]/50 bg-white/10 shadow-xl ring-8 ring-white/5 backdrop-blur-xs">
                        <span className="font-serif text-4xl font-extrabold tracking-wide text-[#F7D29E]">
                          {owner.initials || brand.initials}
                        </span>
                      </div>

                      <div className="relative mt-6 space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7D29E]/35 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7D29E]">
                          <Award className="h-3.5 w-3.5 text-[#D9822B]" />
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
                  <div className="absolute right-3 bottom-3 left-3 rounded-2xl border border-white/20 bg-[#062416]/85 p-4 text-white shadow-lg backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-white">
                          {owner.name}
                        </p>
                        <p className="truncate text-xs text-[#F7D29E]">
                          {owner.role}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9822B] text-white shadow-xs">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Contact Bar Under Portrait */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#0A3A23]/15 bg-white px-3 py-2.5 text-xs font-bold text-[#0A3A23] transition hover:border-[#0A3A23] hover:bg-[#0A3A23] hover:text-white"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#D9822B]" />
                    <span>Call Office Desk</span>
                  </a>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      `Hello ${brand.agencyName}, I would like to connect regarding travel or visa consultation.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#0A3A23] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9822B]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#F7D29E]" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Owner Story, Quote & Commitments */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3E2] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#BF6F1E]">
                <Award className="h-3.5 w-3.5 text-[#D9822B]" />
                {owner.badge}
              </span>

              <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-[#0A3A23] sm:text-4xl">
                {owner.sectionTitle}
              </h2>

              <p className="mt-2 text-sm font-semibold text-gray-600">
                {owner.name} — {owner.role}
              </p>

              {/* Pull Quote */}
              <blockquote className="relative mt-6 rounded-2xl border border-[#F7D29E]/80 bg-[#FFFBF5] p-6 shadow-2xs">
                <Quote className="mb-2 h-7 w-7 text-[#D9822B]/70" />
                <p className="font-serif text-base font-semibold italic leading-relaxed text-[#0A3A23] sm:text-lg">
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
                      className="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-[#F9FAFB] px-4 py-3 text-xs font-bold text-[#0A3A23] sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D9822B]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signature & CTA */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0A3A23]/15 bg-[#F0F7F3] px-5 py-4">
                <div>
                  <p className="font-serif text-lg font-extrabold text-[#0A3A23]">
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
      <section className="border-b border-gray-200/80 bg-[#F0F7F3] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="inline-block rounded-full border border-[#0A3A23]/20 bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0A3A23]">
              Mission &amp; Values
            </span>
            <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
              How We Work for Every Traveler
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#0A3A23]/15 bg-[#062416] p-7 text-white shadow-lg sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#F7D29E] ring-1 ring-white/15">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-extrabold text-white sm:text-2xl">
                Our Mission
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {about.mission}
              </p>
            </div>

            <div className="rounded-3xl border border-[#0A3A23]/15 bg-white p-7 shadow-sm sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F7D29E] bg-[#FEF3E2] text-[#BF6F1E]">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-extrabold text-[#0A3A23] sm:text-2xl">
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
                className="group relative overflow-hidden border-gray-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0A3A23]/40 hover:shadow-lg"
              >
                <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#0A3A23] to-[#D9822B] opacity-0 transition-opacity group-hover:opacity-100" />
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7D29E] bg-[#FEF3E2] text-xs font-extrabold text-[#BF6F1E] transition-colors group-hover:bg-[#D9822B] group-hover:text-white">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#0A3A23]">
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf7f1] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0A3A23]">
                <Compass className="h-3.5 w-3.5 text-[#D9822B]" />
                Our Core Services
              </span>
              <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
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
                  <Card className="flex h-full flex-col justify-between border-gray-200/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0A3A23]/40 hover:shadow-lg">
                    <div>
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-[#0A3A23] transition-colors group-hover:text-[#D9822B]">
                        {sector.label}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        {sector.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A3A23] group-hover:text-[#D9822B]">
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
