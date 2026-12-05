'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe,
  GraduationCap,
  MapPin,
  MessageSquare,
  PhoneCall,
  Plane,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { publicContentConfig } from '@/config/public-content.config';
import { useBrand } from '@/components/providers/BrandProvider';

type DockTab = 'services' | 'tracker' | 'desk';

const QUICK_SECTORS = [
  {
    Icon: Globe,
    title: 'Tourist & Visit Visas',
    subtitle: 'Checklist & filing guidance',
    href: '/visa-services?category=TOURIST_VISA',
    accent: 'bg-[#EEF2FF] text-[#1E1B4B]',
  },
  {
    Icon: GraduationCap,
    title: 'Student Visa',
    subtitle: 'Admissions & SOP support',
    href: '/visa-services?category=STUDENT_VISA',
    accent: 'bg-[#FFF7ED] text-[#D9480F]',
  },
  {
    Icon: Briefcase,
    title: 'Europe Work Permits',
    subtitle: 'Legal employment files',
    href: '/visa-services?category=WORK_PERMIT',
    accent: 'bg-[#EEF2FF] text-[#1E1B4B]',
  },
  {
    Icon: Compass,
    title: 'Tours & Hajj/Umrah',
    subtitle: 'Curated group & VIP plans',
    href: '/packages',
    accent: 'bg-[#FFF7ED] text-[#D9480F]',
  },
];

export function HeroSection() {
  const { hero, stats } = publicContentConfig;
  const brand = useBrand();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DockTab>('services');
  const [trackingCode, setTrackingCode] = useState('');

  const cleanPhone = brand.phone.replace(/\s+/g, '');
  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackingCode.trim().toUpperCase();
    if (!cleaned) {
      router.push('/track-status');
      return;
    }
    router.push(`/track-status?code=${encodeURIComponent(cleaned)}`);
  };

  return (
    <section className="relative bg-[#F8F9FC]">
      {/* Top Full-Bleed Photographic Stage (No Gradient Overlays) */}
      <div className="relative overflow-hidden bg-[#110E33] pt-12 pb-28 text-white sm:pt-16 sm:pb-36">
        <Image
          src="/images/hero-bg.jpg"
          alt="Commercial passenger aircraft cruising above golden-hour clouds for Softilo Fly"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FDBA74]/35 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#FDBA74] backdrop-blur-md sm:text-sm">
              <Plane className="h-3.5 w-3.5 text-[#FB923C]" />
              <span>{hero.badge}</span>
            </div>

            <h1 className="font-serif text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Fly Smarter.{' '}
              <span className="relative inline-block text-[#FDBA74]">
                Travel Without Guesswork.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-indigo-100/90 sm:text-lg">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href={hero.primaryCta.href}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9480F] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#D9480F]/30 transition hover:-translate-y-0.5 hover:bg-[#B83B0A] sm:w-auto sm:text-base"
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href={hero.secondaryCta.href}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#110E33] sm:w-auto sm:text-base"
              >
                <ShieldCheck className="h-4 w-4 text-[#FDBA74]" />
                <span>{hero.secondaryCta.label}</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-indigo-100/85 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FDBA74]" />
                100% Legal Visa &amp; Permit Filing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FDBA74]" />
                Multi-Airline Fare Sourcing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FDBA74]" />
                {brand.shortLocation} Office Desk
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Interactive Command Dock */}
      <div className="relative z-20 mx-auto -mt-18 max-w-6xl px-4 pb-12 sm:-mt-22 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#1E1B4B]/12 bg-white shadow-2xl">
          {/* Tab Switcher Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-[#F3F5FF] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === 'services'
                    ? 'bg-[#1E1B4B] text-white shadow-xs'
                    : 'text-[#1E1B4B] hover:bg-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-[#D9480F]" />
                Explore Services
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tracker')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === 'tracker'
                    ? 'bg-[#1E1B4B] text-white shadow-xs'
                    : 'text-[#1E1B4B] hover:bg-white'
                }`}
              >
                <Search className="h-3.5 w-3.5 text-[#D9480F]" />
                Track File Status
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('desk')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === 'desk'
                    ? 'bg-[#1E1B4B] text-white shadow-xs'
                    : 'text-[#1E1B4B] hover:bg-white'
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#D9480F]" />
                Direct Advisor Desk
              </button>
            </div>

            <span className="hidden items-center gap-1.5 rounded-full border border-[#1E1B4B]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#1E1B4B] md:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Desk Open • {brand.phone}
            </span>
          </div>

          {/* Tab Panel Content */}
          <div className="p-5 sm:p-6">
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {QUICK_SECTORS.map(({ Icon, title, subtitle, href, accent }) => (
                  <Link
                    key={title}
                    href={href}
                    className="group flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-[#F8F9FC] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#1E1B4B]/40 hover:bg-white hover:shadow-md"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#1E1B4B] group-hover:text-[#D9480F]">
                        {title}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {subtitle}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#D9480F]" />
                  </Link>
                ))}
              </div>
            )}

            {activeTab === 'tracker' && (
              <form
                onSubmit={handleQuickTrack}
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <label htmlFor="hero-track-code" className="sr-only">
                    Tracking Code
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      id="hero-track-code"
                      type="text"
                      value={trackingCode}
                      onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                      placeholder="Enter your file tracking code (e.g. SV-820383)"
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#F8F9FC] pr-4 pl-10 font-mono text-sm uppercase text-gray-900 placeholder:normal-case placeholder:font-sans placeholder:text-gray-400 focus:border-[#1E1B4B] focus:bg-white focus:ring-2 focus:ring-[#1E1B4B]/15 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D9480F] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#B83B0A]"
                >
                  <span>Check Live Status</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {activeTab === 'desk' && (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
                    <MapPin className="h-4 w-4 text-[#D9480F]" />
                    <span>{brand.address}</span>
                  </p>
                  <p className="text-xs text-gray-600">
                    {brand.officeHours} • Bangla &amp; English Consultation
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      `Hello ${brand.agencyName}, I would like to inquire about your travel & visa services.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#D9480F] px-4 text-xs font-bold text-white transition hover:bg-[#B83B0A]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    WhatsApp Desk
                  </a>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#EEF2FF] px-4 text-xs font-bold text-[#1E1B4B] transition hover:bg-[#1E1B4B] hover:text-white"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Call {brand.phone}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Metrics Trust Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-2xl border border-[#1E1B4B]/10 bg-white px-4 py-3.5 shadow-2xs"
            >
              <span className="text-xl font-extrabold text-[#D9480F] tabular-nums sm:text-2xl">
                {stat.value}
              </span>
              <span className="text-xs font-semibold leading-snug text-[#1E1B4B]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
