import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import rehypeVideoEmbed from './src/plugins/rehype-video-embed.mjs';
import rehypeBaseUrl from './src/plugins/rehype-base-url.mjs';
import rehypeReportLinks from './src/plugins/rehype-report-links.mjs';

export default defineConfig({
  site: 'https://kevinwangsheng.github.io',
  base: '/my-blog',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['three', '@react-three/fiber', '@react-three/drei', 'framer-motion'],
    },
  },
  markdown: {
    rehypePlugins: [rehypeVideoEmbed, [rehypeBaseUrl, '/my-blog'], [rehypeReportLinks, '/my-blog']],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: true,
    },
  },
});
