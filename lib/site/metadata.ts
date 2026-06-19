import type { Metadata } from 'next';
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from './content';

export function pageMetadata({
  title,
  description,
  path = '',
  keywords = [],
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = title.includes('GrokSight') ? title : `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    keywords: [
      'GrokSight',
      'crypto memory game',
      'play to earn',
      '$BONGA',
      'memory match',
      'Solana game',
      ...keywords,
    ],
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

export const DEFAULT_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Play-to-Earn Crypto Memory Game`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  keywords: [
    'GrokSight',
    'GrokSight Memory',
    'crypto memory game',
    'play to earn',
    '$BONGA',
    'memory match game',
    'Solana',
    'Grok game',
  ],
  openGraph: {
    title: `${SITE_NAME} — Play-to-Earn Crypto Memory Game`,
    description: SITE_TAGLINE,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_TAGLINE,
  },
};