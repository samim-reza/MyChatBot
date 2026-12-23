import { siteConfig } from '@/config/metadata';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const routes: Array<{ path: string; priority: number }> = [
  { path: '/', priority: 1 },
  { path: '/work-experience/', priority: 0.9 },
  { path: '/projects/', priority: 0.9 },
  { path: '/journey/', priority: 0.7 },
  { path: '/journey/certificates/', priority: 0.6 },
  { path: '/resume/', priority: 0.8 },
  { path: '/contact/', priority: 0.8 },
  { path: '/chat/', priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return routes.map(({ path, priority }) => ({
    url: `${siteConfig.url}${path}`,
    lastModified,
    changeFrequency: 'monthly',
    priority,
  }));
}
