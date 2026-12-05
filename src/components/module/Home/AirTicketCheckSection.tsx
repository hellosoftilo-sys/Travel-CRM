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
  ShieldCheck,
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
  'flex h-11 w-full rounded-xl border border-gray-200 bg-white pr-3.5 pl-10 text-sm font-medium text-[#1F2937] shadow-2xs transition focus:border-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#1E1B4B]/15';

const POPULAR_DESTINATIONS = [
  'Saudi Arabia (Riyadh / Jeddah)',
  'Dubai, UAE',
  'Malaysia (Kuala Lumpur)',
  'United Kingdom (London)',
  'Romania',
] as const;

const FLIGHT_GUARANTEES = [
  'Multi-airline fare comparison across regional & global carriers',
  'Clear baggage allowance, date-change & cancellation rules upfront',
  'Verified e-ticket & PNR itinerary issued directly from our desk',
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
      className="border-y border-gray-200/80 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#1E1B4B]/15 bg-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Midnight Indigo Concierge Summary */}
            <div className="relative flex flex-col justify-between overflow-hidden bg-[#110E33] p-7 text-white sm:p-9 lg:col-span-5">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDBA74]/35 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                  <Plane className="h-3.5 w-3.5 text-[#FB923C]" />
                  Air Ticket Desk
                </span>

                <h2 className="mt-4 font-serif text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                  Check Flight Fares &amp; Seat Availability
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-indigo-100/85">
                  Send your route and travel date straight to our ticketing specialists on WhatsApp for rapid multi-carrier options and transparent total pricing.
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/15 pt-5 text-xs text-indigo-100 sm:text-sm">
                  {FLIGHT_GUARANTEES.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FDBA74]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-7 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDBA74]">
                  Key Departure Corridors
                </p>
                <p className="mt-1 text-xs font-medium text-white">
                  Dhaka (DAC) &amp; Chattogram (CGP) → Middle East, Europe, UK &amp; Southeast Asia
                </p>
              </div>
            </div>

            {/* Right Interactive Flight Form */}
            <div className="bg-[#F8F9FC]/60 p-6 sm:p-9 lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#1E1B4B] sm:text-lg">
                  Request Live Fare Quote
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#9A3412]">
                  <MessageCircle className="h-3.5 w-3.5 text-[#D9480F]" />
                  Direct WhatsApp Air Desk
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* From Dropdown */}
                  <div>
                    <Label
                      htmlFor="ticket-from"
                      className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]"
                    >
                      From *
                    </Label>
                    <div className="relative">
                      <PlaneTakeoff className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/70" />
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
                      className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]"
                    >
                      To Destination *
                    </Label>
                    <div className="relative">
                      <PlaneLanding className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D9480F]" />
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
                        className="h-11 bg-white pl-10 text-sm font-medium shadow-2xs"
                        required
                      />
                    </div>
                  </div>

                  {/* Preferred Date (Optional) */}
                  <div>
                    <Label
                      htmlFor="ticket-date"
                      className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]"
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
                        className="h-11 bg-white pl-10 text-sm font-medium shadow-2xs"
                      />
                    </div>
                  </div>

                  {/* Airline (Optional Dropdown) */}
                  <div>
                    <Label
                      htmlFor="ticket-airline"
                      className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B]"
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

                {/* Popular quick-fill destination chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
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
                            ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-[#D9480F] hover:bg-[#FFF7ED] hover:text-[#9A3412]'
                        }`}
                      >
                        {dest}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="gold"
                    size="lg"
                    className="h-12 w-full px-7 text-sm font-bold shadow-md shadow-[#D9480F]/25 sm:w-auto sm:text-base"
                  >
                    <MessageCircle className="h-4.5 w-4.5" />
                    <span>Check Fare on WhatsApp</span>
                  </Button>
                </div>

                {lastWhatsappUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#EEF2FF] px-4 py-2.5 text-xs text-[#1E1B4B]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Flight inquiry prepared for WhatsApp.
                    </span>
                    <a
                      href={lastWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#1E1B4B] underline hover:text-[#D9480F]"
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
      </div>
    </section>
  );
}
