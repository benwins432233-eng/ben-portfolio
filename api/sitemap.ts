import { type ApiRequest, type ApiResponse, loadStoredRecord } from "./_store.js";
import { slugify } from "../src/lib/portfolioSchema.js";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).end("Method Not Allowed");
  }

  try {
    const record = await loadStoredRecord();
    const { seo, settings, projects, articles } = record.state;

    if (!seo.allowIndexing) {
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
    }

    const baseUrl = (seo.canonicalUrl || settings.siteUrl || "https://ben-wins.vercel.app").replace(/\/+$/, "");
    const urls: string[] = [`${baseUrl}/`];

    for (const project of projects) {
      if (project.status === "published") {
        const slug = project.slug || slugify(project.title);
        if (slug) urls.push(`${baseUrl}/projects/${slug}`);
      }
    }

    for (const article of articles) {
      if (article.status === "published") {
        const slug = article.slug || slugify(article.title);
        if (slug) urls.push(`${baseUrl}/articles/${slug}`);
      }
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
      "</urlset>",
    ].join("\n");

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("Sitemap error:", error);
    return res.status(500).end("Server Error");
  }
}
