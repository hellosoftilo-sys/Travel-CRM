'use client';

import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
} from 'lucide-react';
import { useBrand } from '@/components/providers/BrandProvider';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

const ORIGIN_AIRPORTS = ['Dhaka (DAC)', 'Chittagong (CGP)'] as const;

const PARTNER_AIRLINES = [
  
  'US-Bangla Airlines',
  'Biman Bangladesh Airlines',
  'Emirates',
  'Qatar Airways',
  'Saudia',
  'flydubai',
  'Turkish Airlines',
  'Etihad Airways',
  'Singapore Airlines',
  'Malaysia Airlines',
  'Thai Airways',
  'Air France',
  'British Airways',
  'KLM',
  'Lufthansa',
  'PIA (Pakistan International)',
  'IndiGo',
  'Air Arabia',
  'flynas',
  'Gulf Air',
  'SriLankan Airlines',
  'Air India',
] as const;

const SELECT_CLASS =
  'flex h-12 w-full rounded-xl border border-gray-200 bg-white pr-3.5 pl-10 text-sm font-medium text-[#1F2937] shadow-2xs transition focus:border-[#0A3A23] focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/15';

const POPULAR_DESTINATIONS = [
  'Saudi Arabia (Riyadh / Jeddah)',
  'Dubai, UAE',
  'Malaysia (Kuala Lumpur)',
  'United Kingdom (London)',
  'Romania',
] as const;

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function formatIsoDateLabel(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate.trim();
  const [, year, monthStr, day] = match;
  const monthIdx = Number(monthStr) - 1;
  const monthName = MONTH_LABELS[monthIdx];
  return monthName ? `${Number(day)} ${monthName} ${year}` : isoDate.trim();
}

export function AirTicketCheckSection() {
  const brand = useBrand();
  const [fromAirport, setFromAirport] = useState<string>(ORIGIN_AIRPORTS[0]);
  const [destination, setDestination] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [airline, setAirline] = useState('');
  const [minDate, setMinDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      setMinDate(`${yyyy}-${mm}-${dd}`);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const cleanWhatsapp = brand.whatsapp.replace(/[^0-9]/g, '');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const cleanDestination = destination.trim();
    if (!cleanDestination) {
      setError('Please enter your destination country or city.');
      return;
    }

    const formattedDate = preferredDate
      ? formatIsoDateLabel(preferredDate)
      : 'Flexible / Any Available Date';
    const cleanAirline = airline.trim() || 'Any Airline';

    const messageLines = [
      `Hello ${brand.agencyName},`,
      'I would like to check Air Ticket availability & fare:',
      `• From: ${fromAirport}`,
      `• To Destination: ${cleanDestination}`,
      `• Preferred Date: ${formattedDate}`,
      `• Preferred Airline: ${cleanAirline}`,
      '',
      'Please share available flight options and best price. Thank you!',
    ];

    const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
      messageLines.join('\n'),
    )}`;

    setLastWhatsappUrl(whatsappUrl);
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section
      id="air-ticket-check"
      className="border-b border-gray-200/80 bg-white py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#0A3A23]/15 bg-gradient-to-br from-[#F4FAF6] via-white to-[#FFF9F2] p-6 shadow-md sm:p-8">
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#D9822B]/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#0A3A23]/6 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0A3A23]/15 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A3A23] shadow-2xs">
                  <Plane className="h-3.5 w-3.5 text-[#D9822B]" />
                  Air Ticket Check
                </span>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0A3A23] sm:text-3xl">
                  Check Flight Fare &amp; Seat Availability
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Select your departure airport, enter your destination, and add optional preferred date &amp; airline to inquire directly on WhatsApp.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F7D29E] bg-[#FEF3E2] px-3.5 py-1.5 text-xs font-bold text-[#9A5412] sm:self-auto">
                <MessageCircle className="h-3.5 w-3.5 text-[#D9822B]" />
                Direct WhatsApp Air Desk
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* From Dropdown */}
                <div>
                  <Label
                    htmlFor="ticket-from"
                    className="text-xs font-bold uppercase tracking-wider text-[#0A3A23]"
                  >
                    From *
                  </Label>
                  <div className="relative">
                    <PlaneTakeoff className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#0A3A23]/70" />
                    <select
                      id="ticket-from"
                      name="fromAirport"
                      value={fromAirport}
                      onChange={(e) => setFromAirport(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {ORIGIN_AIRPORTS.map((airport) => (
                        <option key={airport} value={airport}>
                          {airport}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* To Destination Text Field */}
                <div>
                  <Label
                    htmlFor="ticket-to"
                    className="text-xs font-bold uppercase tracking-wider text-[#0A3A23]"
                  >
                    To Destination *
                  </Label>
                  <div className="relative">
                    <PlaneLanding className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D9822B]" />
                    <Input
                      id="ticket-to"
                      name="destination"
                      type="text"
                      value={destination}
                      onChange={(e) => {
                        setDestination(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g., Dubai, Riyadh, London"
                      className="h-12 pl-10 text-sm font-medium shadow-2xs"
                      required
                    />
                  </div>
                </div>

                {/* Preferred Date (Optional) */}
                <div>
                  <Label
                    htmlFor="ticket-date"
                    className="text-xs font-bold uppercase tracking-wider text-[#0A3A23]"
                  >
                    Preferred Date{' '}
                    <span className="font-normal normal-case text-gray-500">
                      (Optional)
                    </span>
                  </Label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <Input
                      id="ticket-date"
                      name="preferredDate"
                      type="date"
                      min={minDate || undefined}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="h-12 pl-10 text-sm font-medium shadow-2xs"
                    />
                  </div>
                </div>

                {/* Airline (Optional Dropdown) */}
                <div>
                  <Label
                    htmlFor="ticket-airline"
                    className="text-xs font-bold uppercase tracking-wider text-[#0A3A23]"
                  >
                    Airline{' '}
                    <span className="font-normal normal-case text-gray-500">
                      (Optional)
                    </span>
                  </Label>
                  <div className="relative">
                    <Plane className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <select
                      id="ticket-airline"
                      name="airline"
                      value={airline}
                      onChange={(e) => setAirline(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      <option value="">Any Airline (Optional)</option>
                      {PARTNER_AIRLINES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                {/* Popular quick-fill destination chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-semibold text-gray-500">
                    Popular:
                  </span>
                  {POPULAR_DESTINATIONS.map((dest) => {
                    const isSelected =
                      destination.trim().toLowerCase() === dest.toLowerCase();
                    return (
                      <button
                        key={dest}
                        type="button"
                        onClick={() => {
                          setDestination(dest);
                          setError(null);
                        }}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                          isSelected
                            ? 'border-[#0A3A23] bg-[#0A3A23] text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-[#D9822B] hover:bg-[#FEF3E2] hover:text-[#9A5412]'
                        }`}
                      >
                        {dest}
                      </button>
                    );
                  })}
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  className="h-12 shrink-0 px-7 text-sm font-bold shadow-md shadow-[#D9822B]/25 sm:text-base"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>Send on WhatsApp</span>
                </Button>
              </div>

              {lastWhatsappUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#edf7f1] px-4 py-2.5 text-xs text-[#0A3A23]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    Flight inquiry prepared for WhatsApp.
                  </span>
                  <a
                    href={lastWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#0A3A23] underline hover:text-[#D9822B]"
                  >
                    <span>Open WhatsApp Chat</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
