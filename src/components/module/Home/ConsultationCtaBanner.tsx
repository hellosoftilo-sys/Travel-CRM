'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search,
} from 'lucide-react';
import { useBrand } from '@/components/providers/BrandProvider';
import { Button } from '@/components/ui/button';

/**
 * Framed atmospheric consultation banner using live agency contact details.
 */
export function ConsultationCtaBanner() {
  const brand = useBrand();
  const cleanPhone = brand.phone.replace(/\s+/g, '');
  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  return (
    <section className="border-t border-gray-200/80 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#1E1B4B]/15 bg-[#110E33] p-7 text-white shadow-2xl sm:p-10 lg:p-12">
          <Image
            src="/images/packages-hero-bg.jpg"
            alt="Coastal sunset backdrop representing curated global travel planning"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-[#110E33]/75" />

          <div className="relative z-10 flex flex-col gap-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FDBA74]/35 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74]">
                  Direct Consultation &amp; File Desk
                </span>

                <h2 className="mt-3 font-serif text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Plan Your Next Trip or Visa File With {brand.agencyName}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-indigo-100/90 sm:text-base">
                  Walk into our office or message our advisors directly for itemized airfare quotes, destination checklists, and official travel proposals.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/contact">
                  <Button variant="gold" size="lg">
                    <span>Free Eligibility Check</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>

                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                    `Hello ${brand.agencyName}, I would like consultation regarding travel or visa services.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#110E33]"
                >
                  <MessageSquare className="h-4 w-4 text-[#FDBA74]" />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>

            {/* 3-Column Info & Self-Service Strip */}
            <div className="grid grid-cols-1 gap-4 border-t border-white/15 pt-7 md:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                  <MapPin className="h-3.5 w-3.5 text-[#FB923C]" />
                  Office Address
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-indigo-100">
                  {brand.address}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                  <Clock className="h-3.5 w-3.5 text-[#FB923C]" />
                  Hotline &amp; Office Hours
                </p>
                <a
                  href={`tel:${cleanPhone}`}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-[#FDBA74]"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-[#FB923C]" />
                  {brand.phone}
                </a>
                <p className="mt-0.5 text-[11px] text-indigo-200/85">
                  {brand.officeHours}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white p-4 text-[#1E1B4B] shadow-md">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B83B0A]">
                    Self-Service Tracker
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#1E1B4B]">
                    Check Existing Application
                  </p>
                </div>
                <Link
                  href="/track-status"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1E1B4B] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9480F]"
                >
                  <Search className="h-3.5 w-3.5" />
                  Track
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
