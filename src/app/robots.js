import { SITE_URL } from '@/lib/site';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /account, /cart and /checkout are NOT blocked here on purpose: they
        // carry a noindex tag, and Google can only see that tag if it may
        // crawl the page. Blocking them could leave them indexed as bare URLs.
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
