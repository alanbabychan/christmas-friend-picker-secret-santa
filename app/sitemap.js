import { SITE_URL } from '@/lib/site-config';

export default function sitemap() {
  return [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/register`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/signin`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
