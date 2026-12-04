import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    category: z.enum(['长文', '视频精炼', '工程日志']),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { notes };
