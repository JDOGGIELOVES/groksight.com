import type { MetadataRoute } from 'next';
import { REALMS, SITE_URL } from '@/lib/site/content';

const STATIC_PAGES = [
  '',
  '/about',
  '/characters',
  '/lore',
  '/how-to-play',
  '/earn-bonga',
  '/vault',
  '/treasury',
  '/burned-bonga',
  '/shop',
  '/leaderboards',
  '/play',
  '/grok-sight-memory-2026',
  '/realms',
  '/cosmic',
  '/cyberpunk',
  '/ocean',
  '/dino',
  '/safari',
  '/game/farm',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries = STATIC_PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : path === '/play' ? 0.9 : 0.8,
  }));

  const realmEntries = REALMS.map((realm) => ({
    url: `${SITE_URL}/realms/${realm.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...realmEntries];
}