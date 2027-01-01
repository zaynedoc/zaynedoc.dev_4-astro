import { siteConfig } from '../data/site';
export function GET() {
  const urls = Object.values(siteConfig.pages).map(page => `<url><loc>${new URL(page.path, siteConfig.url).href}</loc><changefreq>monthly</changefreq><priority>${page.path === '/' ? '1' : '0.8'}</priority></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
