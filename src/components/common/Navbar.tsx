'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Menu, Phone, Search, X } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { useBrand } from '@/components/providers/BrandProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Home', href: '/', exact: true },
  { label: 'About Us', href: '/about', exact: false },
  { label: 'Visa & Immigration', href: '/visa-services', exact: false },
  { label: 'Tour & Hajj Packages', href: '/packages', exact: false },
  { label: 'Free Eligibility Check', href: '/contact', exact: false },
];

export function Navbar({ hasPackages = false }: { hasPackages?: boolean }) {
  const pathname = usePathname();
  const brand = useBrand();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavLinks = hasPackages
    ? NAV_LINKS
    : NAV_LINKS.filter((item) => item.href !== '/packages');

  const cleanPhone = brand.phone.replace(/\s+/g, '');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isRouteActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div className="hidden border-b border-white/10 bg-[#110E33] text-xs text-slate-200 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex shrink-0 items-center gap-1.5 font-medium transition hover:text-[#FDBA74]"
            >
              <Phone className="h-3.5 w-3.5 text-[#D9480F]" />
              <span>{brand.phone}</span>
            </a>
            <a
              href={`mailto:${brand.email}`}
              className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium transition hover:text-[#FDBA74]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#D9480F]" />
              <span className="truncate">{brand.email}</span>
            </a>
          </div>
          <div className="flex min-w-0 items-center gap-1.5 text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D9480F]" />
            <span className="max-w-md truncate">{brand.address}</span>
          </div>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          isScrolled
            ? 'border-b border-gray-200/80 bg-white/95 py-2 shadow-md backdrop-blur-md'
            : 'border-b border-gray-100 bg-white py-2.5',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-gray-200 p-2 text-[#1E1B4B] hover:bg-[#EEF2FF] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo href="/" size="md" />
          </div>

          <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1.5">
            {visibleNavLinks.map((item) => {
              const active = isRouteActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm',
                    active
                      ? 'bg-[#EEF2FF] font-bold text-[#1E1B4B]'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-[#1E1B4B]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/track-status"
              className={cn(
                'ml-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors xl:px-3.5',
                pathname.startsWith('/track-status')
                  ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white shadow-xs'
                  : 'border-[#1E1B4B]/20 bg-[#EEF2FF] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-white',
              )}
            >
              <Search className="h-3.5 w-3.5" />
              Track My File
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/track-status"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#1E1B4B]/20 bg-[#EEF2FF] px-2.5 py-1.5 text-xs font-bold text-[#1E1B4B] lg:hidden"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Track</span>
            </Link>
            <Link href="/contact" className="shrink-0">
              <Button variant="gold" size="sm" className="px-3 sm:px-3.5">
                <span className="sm:hidden">Quote</span>
                <span className="hidden sm:inline">Apply / Get Quote</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Menu Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#110E33]/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-gray-100 px-5">
              <Logo href="/" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5 text-[#1E1B4B]" />
              </button>
            </div>

            <div className="flex-1 space-y-1.5 overflow-y-auto p-4">
              {visibleNavLinks.map((item) => {
                const active = isRouteActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'block rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      active
                        ? 'border border-[#1E1B4B]/20 bg-[#EEF2FF] font-bold text-[#1E1B4B]'
                        : 'text-gray-700 hover:bg-gray-100',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/track-status"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#EEF2FF] px-3.5 py-2.5 text-sm font-bold text-[#1E1B4B]"
              >
                <Search className="h-4 w-4 text-[#D9480F]" />
                Track My File Status
              </Link>
            </div>

            <div className="space-y-2 border-t border-gray-100 bg-[#F8F9FC] p-4 text-xs text-gray-600">
              <p className="font-semibold text-[#1E1B4B]">Direct Office Contact</p>
              <a
                href={`tel:${cleanPhone}`}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D9480F] px-3 py-2.5 font-bold text-white shadow-xs hover:bg-[#B83B0A]"
              >
                <Phone className="h-3.5 w-3.5 fill-white" />
                Call {brand.phone}
              </a>
              <a
                href={`mailto:${brand.email}`}
                className="flex items-center gap-1.5 truncate rounded-xl border border-gray-200 bg-white px-3 py-2 font-medium text-gray-700 hover:text-[#1E1B4B]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#D9480F]" />
                <span className="truncate">{brand.email}</span>
              </a>
              <p className="flex items-start gap-1.5 px-1 text-[11px] leading-relaxed text-gray-500">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9480F]" />
                <span>{brand.address}</span>
              </p>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl border border-[#1E1B4B] bg-white px-3 py-2 font-bold text-[#1E1B4B] hover:bg-[#EEF2FF]"
              >
                Apply / Get Quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
