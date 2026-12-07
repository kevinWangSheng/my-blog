import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { withBase } from '../lib/url';

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://kevinwangsheng.github.io');
  const feedSite = new URL(withBase('/'), origin);
  const notes = await getCollection('notes');
  const sorted = notes.filter((entry) => !entry.data.parent).sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );

  return rss({
    title: 'piggy',
    description: '在研究 agent infra 中，暂时未做出什么比较有名的东西，在努力中... 🛠️🐷',
    site: feedSite,
    items: sorted.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.publishedAt,
      link: withBase(`/notes/${entry.id}`),
      categories: [entry.data.category, ...entry.data.tags],
    })),
    customData: '<language>zh-CN</language>',
  });
};
