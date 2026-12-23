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
    // 交互版 HTML（public/ 下的站内路径，如 /notes/interactive/xxx.html）
    interactive: z.string().optional(),
    // 附属页：所属文章的 slug；有 parent 的页面不进笔记列表/首页/RSS
    parent: z.string().optional(),
    // 独立网页：正文就是 public/notes/<slug>/index.html，不再由 [slug].astro 生成
    standalone: z.boolean().default(false),
    // 独立网页的正文不在 Markdown 里，阅读时长（分钟）手动填写
    readingMinutes: z.number().optional(),
  }),
});

export const collections = { notes };
