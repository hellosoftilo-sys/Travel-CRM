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
 * Evergreen office consultation and self-service tracking CTA banner rendered
 * at the bottom of the homepage using live agency brand contact details.
 */
export function ConsultationCtaBanner() {
  const brand = useBrand();
  const cleanPhone = brand.phone.replace(/\s+/g, '');
  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  return (
    <section className="border-t border-gray-200/80 bg-[#F0F7F3] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#0A3A23]/15 bg-[#062416] text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Copy & Live Office Actions */}
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F7D29E]/35 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7D29E]">
                  Direct Consultation &amp; File Desk
                </span>

                <h2 className="mt-4 font-serif text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Speak Directly With {brand.agencyName} Advisors
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  Whether you are comparing airfares, preparing embassy documents, or planning a custom trip, our desk prepares clear checklists and official quotations tailored to your journey.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F7D29E]">
                      <MapPin className="h-3.5 w-3.5 text-[#D9822B]" />
                      Office Location
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {brand.address}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F7D29E]">
                      <Clock className="h-3.5 w-3.5 text-[#D9822B]" />
                      Desk Hours &amp; Hotline
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-white">
                      {brand.phone}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      {brand.officeHours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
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
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white hover:text-[#062416]"
                >
                  <MessageSquare className="h-4 w-4 text-[#F7D29E]" />
                  <span>WhatsApp Desk</span>
                </a>

                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold text-slate-200 transition hover:border-[#F7D29E] hover:text-white"
                >
                  <PhoneCall className="h-4 w-4 text-[#D9822B]" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            {/* Right Visual Backdrop */}
            <div className="relative min-h-[260px] lg:col-span-5 lg:min-h-full">
              <Image
                src="/images/packages-hero-bg.jpg"
                alt="Golden hour coastal view representing international travel planning"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062416] via-[#062416]/35 to-transparent lg:bg-gradient-to-r lg:from-[#062416] lg:via-[#062416]/25 lg:to-transparent" />

              <div className="absolute right-5 bottom-5 left-5 rounded-2xl border border-white/20 bg-white/95 p-4 text-[#0A3A23] shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#BF6F1E]">
                      Self-Service File Portal
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0A3A23]">
                      Already submitted an inquiry?
                    </p>
                  </div>
                  <Link
                    href="/track-status"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0A3A23] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#D9822B]"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Track Status
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
