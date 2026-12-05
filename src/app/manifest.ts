import type { MetadataRoute } from 'next';
import { brandConfig } from '@/config/brand.config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brandConfig.agencyName,
    short_name: brandConfig.shortName,
    description: brandConfig.seo.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#F8F9FC',
    theme_color: brandConfig.theme.primaryHex,
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
