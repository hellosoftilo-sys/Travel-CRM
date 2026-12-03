import type { MetadataRoute } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { buildBackendUrl } from '@/lib/auth-refresh';
import { getSiteUrl } from '@/lib/seo';
import { isPackageCategory } from '@/config/brand.config';
import type { Country, PaginationMeta, TourPackage, VisaService } from '@/types/api';

const FALLBACK_LAST_MODIFIED = new Date('2026-11-26T00:00:00.000Z');
const MAX_SITEMAP_PAGES = 10;

async function fetchAllPublicItems<T>(baseEndpoint: string): Promise<T[]> {
  const allItems: T[] = [];

  for (let page = 1; page <= MAX_SITEMAP_PAGES; page++) {
    const separator = baseEndpoint.includes('?') ? '&' : '?';
    const url = buildBackendUrl(`${baseEndpoint}${separator}page=${page}&limit=100`);
    if (!url) break;

    try {
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) break;
      const raw = (await res.json().catch(() => null)) as
        | { data?: T[]; meta?: PaginationMeta }
        | T[]
        | null;

      if (Array.isArray(raw)) {
        allItems.push(...raw);
        break;
      }

      if (raw && typeof raw === 'object' && Array.isArray(raw.data)) {
        allItems.push(...raw.data);
        const totalPages = raw.meta?.totalPages ?? 1;
        if (page >= totalPages || raw.data.length === 0) {
          break;
        }
      } else {
        break;
      }
    } catch {
      break;
    }
  }

  return allItems;
}

async function getCachedSitemapEntries(
  baseUrl: string,
): Promise<MetadataRoute.Sitemap> {
  'use cache';
  cacheLife('hours');
  cacheTag('visa-catalog');

  const [packages, countries, services] = await Promise.all([
    fetchAllPublicItems<TourPackage>('/packages'),
    fetchAllPublicItems<Country>('/countries'),
    fetchAllPublicItems<VisaService>('/visa-services'),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 1,
      images: [`${baseUrl}/opengraph-image`],
    },
    {
      url: `${baseUrl}/packages`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.95,
      images: [`${baseUrl}/images/packages-hero-bg.jpg`],
    },
    {
      url: `${baseUrl}/packages?category=TOUR`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/packages?category=HAJJ_UMRAH`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/visa-services`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.95,
      images: [`${baseUrl}/images/visa-hero-bg.jpg`],
    },
    {
      url: `${baseUrl}/visa-services?category=STUDENT_VISA`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/visa-services?category=WORK_PERMIT`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/visa-services?category=TOURIST_VISA`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/track-status`,
      lastModified: FALLBACK_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const packageRoutes: MetadataRoute.Sitemap = packages
    .filter((pkg) => !pkg.isArchived && isPackageCategory(pkg.category))
    .map((pkg) => ({
      url: `${baseUrl}/packages/${pkg.id}`,
      lastModified: pkg.updatedAt ? new Date(pkg.updatedAt) : FALLBACK_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
      images: [`${baseUrl}/images/packages-hero-bg.jpg`],
    }));

  const countryRoutes: MetadataRoute.Sitemap = countries.map((country) => ({
    url: `${baseUrl}/visa-services/${country.slug}`,
    lastModified: country.updatedAt
      ? new Date(country.updatedAt)
      : FALLBACK_LAST_MODIFIED,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((svc) => Boolean(svc.country?.slug && svc.slug))
    .map((svc) => ({
      url: `${baseUrl}/visa-services/${svc.country!.slug}/${svc.slug}`,
      lastModified: svc.updatedAt ? new Date(svc.updatedAt) : FALLBACK_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [
    ...staticRoutes,
    ...packageRoutes,
    ...countryRoutes,
    ...serviceRoutes,
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getCachedSitemapEntries(getSiteUrl());
}
