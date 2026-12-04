import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://example.com');
  const notes = await getCollection('notes');
  const sorted = [...notes].sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );

  const latestDate = sorted[0]
    ? formatDate(sorted[0].data.updated ?? sorted[0].data.publishedAt)
    : undefined;

  const staticUrls: Array<{ loc: string; lastmod?: string }> = [
    { loc: new URL('/', base).href, lastmod: latestDate },
    { loc: new URL('/notes', base).href, lastmod: latestDate },
    { loc: new URL('/playground', base).href },
  ];

  const noteUrls = sorted.map((entry) => ({
    loc: new URL(`/notes/${entry.id}`, base).href,
    lastmod: formatDate(entry.data.updated ?? entry.data.publishedAt),
  }));

  const entries = [...staticUrls, ...noteUrls]
    .map(
      ({ loc, lastmod }) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>${
          lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
        }\n  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
