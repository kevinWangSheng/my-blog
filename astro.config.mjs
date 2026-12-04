import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import rehypeVideoEmbed from './src/plugins/rehype-video-embed.mjs';

export default defineConfig({
  // TODO: 替换为实际部署域名
  site: 'https://example.com',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['three', '@react-three/fiber', '@react-three/drei', 'framer-motion'],
    },
  },
  markdown: {
    rehypePlugins: [rehypeVideoEmbed],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: true,
    },
  },
});
