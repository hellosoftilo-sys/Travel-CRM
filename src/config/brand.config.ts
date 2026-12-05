/**
 * ============================================================================
 * CENTRALIZED WHITE-LABEL BRAND CONFIGURATION
 * ============================================================================
 * When cloning this project for a new Travel Agency client:
 * 1. Update this single file (`brand.config.ts`) for agency name, logo, colors,
 *    contact details, currency, and SEO metadata.
 * 2. Update `public-content.config.ts` and `src/app/(Public)` for landing page
 *    custom design.
 * 3. The entire `(Dashboard)` CRM, Quotation Engine, and RBAC
 *    automatically adapt without changing a single dashboard file.
 * ============================================================================
 */

import { ServiceCategory } from '@/types/api';

export const PACKAGE_CATEGORIES: ServiceCategory[] = ['TOUR', 'HAJJ_UMRAH'];

export function isPackageCategory(category?: ServiceCategory | string): boolean {
  return category === 'TOUR' || category === 'HAJJ_UMRAH';
}

export interface SectorMetaConfig {
  key: ServiceCategory;
  label: string;
  shortLabel: string;
  badgeColor: string;
  description: string;
}

export const SECTOR_CATALOG: Record<ServiceCategory, SectorMetaConfig> = {
  TOUR: {
    key: 'TOUR',
    label: 'Holiday Tours & Air Tickets',
    shortLabel: 'Holiday Tour',
    badgeColor: 'bg-[#EEF2FF] text-[#1E1B4B] border-[#1E1B4B]/20',
    description: 'Domestic & international holiday packages, air tickets, hotels, and tourist visas.',
  },
  HAJJ_UMRAH: {
    key: 'HAJJ_UMRAH',
    label: 'Hajj & Umrah Packages',
    shortLabel: 'Hajj & Umrah',
    badgeColor: 'bg-[#1E1B4B] text-white border-[#1E1B4B]',
    description: 'Nusuk-verified Hajj & Umrah packages with walking-distance Haram hotels.',
  },
  WORK_PERMIT: {
    key: 'WORK_PERMIT',
    label: 'Europe & Global Work Permits',
    shortLabel: 'Work Permit',
    badgeColor: 'bg-[#FFF7ED] text-[#B83B0A] border-[#FDBA74]',
    description: 'Verified overseas employment permits (Albania, Romania, Croatia & GCC) with BMET processing.',
  },
  STUDENT_VISA: {
    key: 'STUDENT_VISA',
    label: 'Study Abroad & Student Visa',
    shortLabel: 'Student Visa',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    description: 'University admission, SOP/CAS support, and student visa counseling.',
  },
};

export interface BrandConfig {
  agencyName: string;
  shortName: string;
  tagline: string;
  legalName: string;
  establishedYear: number;
  /**
   * Toggle which service verticals this agency sells!
   * Simply remove or reorder categories when cloning for a niche agency.
   */
  enabledCategories: ServiceCategory[];
  logo: {
    primaryText: string;
    accentText: string;
    imageUrl?: string;
    faviconUrl: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    officeHours: string;
    googleMapsUrl?: string;
  };
  socials: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  defaults: {
    currency: string;
    currencySymbol: string;
    locale: string;
  };
  theme: {
    primaryHex: string;
    accentHex: string;
  };
  seo: {
    titleTemplate: string;
    defaultTitle: string;
    description: string;
    keywords: string[];
  };
}

export const brandConfig: BrandConfig = {
  agencyName: 'Softilo Fly',
  shortName: 'Softilo Fly',
  tagline: 'Explore the world with us',
  legalName: 'Softilo Fly',
  establishedYear: 2026,
  enabledCategories: ['TOUR', 'HAJJ_UMRAH', 'WORK_PERMIT', 'STUDENT_VISA'],
  logo: {
    primaryText: 'Softilo ',
    accentText: 'Fly',
    faviconUrl: '/favicon.ico',
  },
  contact: {
    phone: '01355-289399',
    whatsapp: '+8801355289399',
    email: 'info@softilofly.com',
    address: 'Feni Center, 5th floor, Lift (4), Post Office Road, Feni, Bangladesh, 3900',
    officeHours: 'Saturday – Thursday: 9:30 AM – 8:00 PM',
  },
  socials: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
  },
  defaults: {
    currency: 'BDT',
    currencySymbol: '৳',
    locale: 'en-BD',
  },
  theme: {
    primaryHex: '#1E1B4B', // Brand Midnight Indigo
    accentHex: '#D9480F',  // Brand Sunset Coral
  },
  seo: {
    titleTemplate: '%s | Softilo Fly',
    defaultTitle:
      'Softilo Fly — Best Travel Agency in Bangladesh | Air Tickets, Tours & Visas',
    description:
      'Softilo Fly (softilofly.com) — Leading & trusted travel agency in Bangladesh for International Air Ticket Booking, Holiday & Group Tour Packages, VIP & Economy Hajj & Umrah, Student Visas, and Europe Work Permits.',
    keywords: [
      'Best Travel Agency in Bangladesh',
      'Top Travel Agency in Bangladesh',
      'Trusted Travel Agency Bangladesh',
      'Travel Agency in Dhaka Bangladesh',
      'Best Travel Agency in Feni',
      'Softilo Fly',
      'Softilo Fly Travel & Tours',
      'softilofly.com',
      'Air Ticket Booking Bangladesh',
      'Holiday Tour Packages Bangladesh',
      'Hajj and Umrah Agency Bangladesh',
      'Student Visa Consultancy Bangladesh',
      'Europe Work Permit Visa Bangladesh',
      'Albania Work Permit Visa',
      'Visa Assistance Bangladesh',
    ],
  },
};
