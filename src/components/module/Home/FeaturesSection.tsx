import Link from 'next/link';
import { ChevronDown, ArrowRight, Search } from 'lucide-react';
import { publicContentConfig } from '@/config/public-content.config';
import { getLiveBrandInfo } from '@/services/settings/settings.service';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Share Travel Goal or Eligibility Request',
    detail:
      'Pick a package, check destination visa requirements, or request a flight quote in Bangla or English.',
    href: '/contact',
  },
  {
    step: '02',
    title: 'Receive Itemized Quote & Tracking Code',
    detail:
      'We separate airline fares, embassy fees, and agency service fees clearly on an official PDF quotation.',
    href: '/packages',
  },
  {
    step: '03',
    title: 'Verified Submission & Live 24/7 Tracking',
    detail:
      'Monitor document checks, embassy milestones, and pre-departure updates anytime online.',
    href: '/track-status',
  },
];

export async function FeaturesSection() {
  const brand = await getLiveBrandInfo();

  return (
    <>
      {/* Split Process Timeline & Service Commitments */}
      <section className="border-t border-gray-200/80 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left: Why Travelers Choose Softilo Fly */}
            <div className="lg:col-span-5">
              <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                Our Operating Standard
              </span>
              <h2 className="mt-2.5 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                Why Travelers Choose {brand.agencyName}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">
                Built around written clarity, legal compliance, and direct accountability from inquiry to boarding.
              </p>

              <div className="mt-6 space-y-3.5">
                {publicContentConfig.features.map((feat, idx) => (
                  <div
                    key={feat.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-gray-200/90 bg-[#F8F9FC] p-4 transition hover:border-[#1E1B4B]/30 hover:bg-white"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FDBA74] bg-[#FFF7ED] text-xs font-extrabold text-[#B83B0A]">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#1E1B4B]">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-gray-600 sm:text-sm">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: 3-Step Client Journey Timeline */}
            <div className="rounded-3xl border border-[#1E1B4B]/12 bg-[#F3F5FF] p-6 sm:p-8 lg:col-span-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B83B0A]">
                    Simple Workflow
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-2xl">
                    From First Question to Boarding Gate
                  </h2>
                </div>
                <Link href="/contact">
                  <Button variant="gold" size="sm">
                    Start Free Assessment →
                  </Button>
                </Link>
              </div>

              <div className="space-y-4">
                {JOURNEY_STEPS.map((item) => (
                  <Link
                    key={item.step}
                    href={item.href}
                    className="group flex items-start justify-between gap-4 rounded-2xl border border-white bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#1E1B4B]/35 hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1E1B4B] text-sm font-extrabold text-white transition-colors group-hover:bg-[#D9480F]">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#1E1B4B] sm:text-base">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-gray-600 sm:text-sm">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#D9480F] transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Split Interactive FAQ Accordion (Synced with FAQPage JSON-LD) */}
      <section className="border-t border-gray-200/80 bg-[#F8F9FC] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="inline-block rounded-full bg-[#FFF7ED] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#B83B0A]">
                Traveler Help &amp; Answers
              </span>
              <h2 className="mt-2.5 font-serif text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">
                Quick answers on transparent quotations, air ticketing, visa checklists, and tracking your file status online.
              </p>

              <Card className="mt-6 border-[#1E1B4B]/12 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                  Already applied?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  Enter your tracking code to view live verification and document progress.
                </p>
                <Link
                  href="/track-status"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#D9480F] hover:underline"
                >
                  <Search className="h-3.5 w-3.5" />
                  Open File Status Tracker →
                </Link>
              </Card>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {publicContentConfig.faqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  open={idx === 0}
                  className="group rounded-2xl border border-gray-200/90 bg-white p-5 shadow-2xs transition open:border-[#1E1B4B]/35 open:shadow-md"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#1E1B4B] sm:text-base [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#1E1B4B] transition-transform duration-200 group-open:rotate-180 group-open:bg-[#D9480F] group-open:text-white">
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-3 border-t border-gray-100 pt-3 text-sm leading-relaxed text-gray-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
