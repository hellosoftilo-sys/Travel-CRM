import type { Metadata } from 'next';
import { brandConfig, SECTOR_CATALOG } from '@/config/brand.config';
import type { LiveBrandInfo } from '@/lib/brand';
import type { TourPackage, VisaService } from '@/types/api';

export const PRODUCTION_SITE_URL = 'https://www.daily-fly.com';

function normalizeSiteUrl(raw: string): string {
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const cleaned = withProto.replace(/\/+$/, '');
  try {
    const parsed = new URL(cleaned);
    if (parsed.hostname.toLowerCase() === 'daily-fly.com') {
      parsed.hostname = 'www.daily-fly.com';
    }
    return parsed.origin;
  } catch {
    return PRODUCTION_SITE_URL;
  }
}

export function getSiteUrl(): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim();
  if (explicit) {
    return normalizeSiteUrl(explicit);
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return normalizeSiteUrl(vercelProd);
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return normalizeSiteUrl(vercelPreview);
  }

  return PRODUCTION_SITE_URL;
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith('/')
    ? pathOrUrl
    : `/${pathOrUrl}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export const NO_INDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export const INDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export interface PageMetadataOptions {
  title: string;
  absoluteTitle?: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  imageAlt?: string;
  noIndex?: boolean;
  siteName?: string;
}

export function buildPageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  keywords,
  ogImage,
  imageAlt,
  noIndex = false,
  siteName = brandConfig.agencyName,
}: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle || `${title} | ${siteName}`;
  const canonicalPath = path.startsWith('/') ? path : `/${path}`;
  const alt = imageAlt || fullTitle;
  const resolvedOgImage = ogImage || '/opengraph-image';

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    keywords: keywords ?? brandConfig.seo.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    robots: noIndex ? NO_INDEX_ROBOTS : INDEX_ROBOTS,
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalPath,
      siteName,
      locale: 'en_BD',
      type: 'website',
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [resolvedOgImage === '/opengraph-image' ? '/twitter-image' : resolvedOgImage],
    },
  };
}

export function buildTravelAgencyJsonLd(brand: LiveBrandInfo) {
  const siteUrl = getSiteUrl();
  const sameAs = Object.values(brandConfig.socials).filter(
    (url): url is string =>
      Boolean(
        url &&
          url.startsWith('http') &&
          !/^https?:\/\/(www\.)?(facebook|instagram|youtube|linkedin)\.com\/?$/i.test(
            url,
          ),
      ),
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${siteUrl}/#organization`,
    name: brand.agencyName,
    legalName: brand.legalName,
    alternateName: [
      'Daily Fly',
      'Daily Fly Tours',
      'Daily Fly Travel Agency',
    ],
    slogan: brand.tagline,
    description: `${brand.agencyName} is a trusted travel agency in Bangladesh providing International & Domestic Air Ticket Booking, Holiday Tour Packages, VIP & Economy Hajj & Umrah Packages, Student Visa Consultancy, and Europe Work Permits.`,
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: toAbsoluteUrl(brand.logoUrl || '/logo.png'),
    },
    image: [
      toAbsoluteUrl('/opengraph-image'),
      toAbsoluteUrl('/images/packages-hero-bg.jpg'),
      toAbsoluteUrl('/images/visa-hero-bg.jpg'),
    ],
    telephone: brand.phone,
    email: brand.email,
    priceRange: '$$',
    currenciesAccepted: brand.defaultCurrency || 'BDT',
    paymentAccepted: 'Cash, Bank Transfer, Mobile Banking',
    address: {
      '@type': 'PostalAddress',
      streetAddress: brand.address,
      addressLocality: brand.cityLabel,
      addressCountry: 'BD',
    },
    areaServed: [
      { '@type': 'Country', name: 'Bangladesh' },
      { '@type': 'Place', name: 'Worldwide' },
    ],
    knowsAbout: [
      'Travel Agency',
      'Daily Fly',
      'Daily Fly Travel and Tours',
      'Travel Agency Services',
      'International Air Ticket Booking',
      'Holiday & Group Tour Packages',
      'Hajj and Umrah Packages',
      'Student Visa Assistance',
      'Europe Work Permit Consultancy',
      'Tourist & Business Visa Processing',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: brand.phone,
      email: brand.email,
      contactType: 'customer service',
      areaServed: 'BD',
      availableLanguage: ['English', 'Bengali'],
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Saturday',
          'Sunday',
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
        ],
        opens: '09:30',
        closes: '20:00',
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${brand.agencyName} Travel & Visa Services`,
      itemListElement: [
        {
          '@type': 'OfferCatalog',
          name: 'Holiday & Group Tour Packages',
          url: `${siteUrl}/packages?category=TOUR`,
        },
        {
          '@type': 'OfferCatalog',
          name: 'Hajj & Umrah Packages',
          url: `${siteUrl}/packages?category=HAJJ_UMRAH`,
        },
        {
          '@type': 'OfferCatalog',
          name: 'Student Visa Consultancy',
          url: `${siteUrl}/visa-services?category=STUDENT_VISA`,
        },
        {
          '@type': 'OfferCatalog',
          name: 'Europe & Global Work Permits',
          url: `${siteUrl}/visa-services?category=WORK_PERMIT`,
        },
        {
          '@type': 'OfferCatalog',
          name: 'Tourist & Business Visa Assistance',
          url: `${siteUrl}/visa-services?category=TOURIST_VISA`,
        },
      ],
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteJsonLd(brand: LiveBrandInfo) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: brand.agencyName,
    url: siteUrl,
    inLanguage: 'en-BD',
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/packages?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListJsonLd(
  name: string,
  items: Array<{ name: string; path: string; description?: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: toAbsoluteUrl(item.path),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function buildPackageJsonLd(pkg: TourPackage, brand: LiveBrandInfo) {
  const siteUrl = getSiteUrl();
  const sectorMeta =
    SECTOR_CATALOG[pkg.category ?? 'TOUR'] ?? SECTOR_CATALOG.TOUR;
  const priceNumber = Number(pkg.basePrice);

  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: pkg.title,
    description: pkg.description.slice(0, 300),
    touristType: sectorMeta.label,
    url: `${siteUrl}/packages/${pkg.id}`,
    image: toAbsoluteUrl('/images/packages-hero-bg.jpg'),
    provider: {
      '@type': 'TravelAgency',
      '@id': `${siteUrl}/#organization`,
      name: brand.agencyName,
      url: siteUrl,
      telephone: brand.phone,
    },
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: pkg.inclusions?.length || 1,
      description: `${pkg.durationDays} Days in ${pkg.destination}`,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/packages/${pkg.id}`,
      priceCurrency: pkg.currency || brand.defaultCurrency || 'BDT',
      price: Number.isFinite(priceNumber) ? priceNumber : 0,
      ...(pkg.validUntil
        ? { priceValidUntil: pkg.validUntil.slice(0, 10) }
        : {}),
      availability: 'https://schema.org/InStock',
    },
  };
}

export function buildVisaServiceJsonLd(
  service: VisaService,
  brand: LiveBrandInfo,
) {
  const siteUrl = getSiteUrl();
  const countryName = service.country?.name || 'International';
  const fee = Number(service.agencyServiceFee);

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${service.title} (${countryName})`,
    description:
      service.shortDescription ||
      `${service.title} visa assistance and document checklist for ${countryName}.`,
    serviceType: service.customCategoryLabel || service.category,
    url: service.country?.slug
      ? `${siteUrl}/visa-services/${service.country.slug}/${service.slug}`
      : `${siteUrl}/visa-services`,
    areaServed: countryName,
    provider: {
      '@type': 'TravelAgency',
      '@id': `${siteUrl}/#organization`,
      name: brand.agencyName,
      url: siteUrl,
      telephone: brand.phone,
    },
    ...(Number.isFinite(fee) && fee > 0
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: service.currency || brand.defaultCurrency || 'BDT',
            price: fee,
          },
        }
      : {}),
  };
}
