import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://zaynedoc.dev',
  output: 'static',
  adapter: process.env.ASTRO_LOCAL_PREVIEW === '1' ? node({ mode: 'middleware' }) : vercel(),
  integrations: [react()],
  redirects: {
    '/work': { status: 308, destination: '/works' },
    '/archive': { status: 308, destination: '/works' },
    '/archive/portfolio-v2/1118': { status: 308, destination: '/works#1118' },
    '/archive/portfolio-v2/szg': { status: 308, destination: '/works#szg' },
    '/works/portfolio-v2/1118': { status: 308, destination: '/works#1118' },
    '/works/portfolio-v2/szg': { status: 308, destination: '/works#szg' },
  },
  devToolbar: { enabled: false },
});
