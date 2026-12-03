import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    category: z.enum(['视频精炼', '技术实践', '思考']),
    tags: z.array(z.string()),
    readingTime: z.string(),
    featured: z.boolean().default(false),
    sourceNote: z.string().optional(),
  }),
});

export const collections = { notes };
