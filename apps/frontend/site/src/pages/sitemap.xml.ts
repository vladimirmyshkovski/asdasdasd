import type { APIRoute } from "astro";

const pages = ["", "about"];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL("https://website.com");
  const urls = ["en", "ru"].flatMap((locale) =>
    pages.map((page) => {
      const path = locale === "en" ? `/${page}` : `/ru/${page}`;
      const loc = new URL(path, base).href;
      return `<url><loc>${loc}</loc></url>`;
    }),
  );

  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;

  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
