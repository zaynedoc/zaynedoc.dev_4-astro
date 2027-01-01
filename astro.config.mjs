import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zaynedoc.dev',
  output: 'static',
  redirects: { '/work': '/works', '/archive': '/works' },
  devToolbar: { enabled: false },
});
