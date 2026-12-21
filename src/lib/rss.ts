// Shared RSS 2.0 renderer, same shape as the Hugo theme's /atom.xml.
import { entryUrl, escapeXml, type Entry } from "./content";

const rfc822 = (d: Date) => d.toUTCString().replace("GMT", "+0000");

interface RssOptions {
	site: URL;
	title: string; // channel title
	description: string;
	selfPath: string; // e.g. "/atom.xml"
	entries: Entry[]; // newest first
}

export function renderRss({ site, title, description, selfPath, entries }: RssOptions) {
	const base = site.href.replace(/\/$/, "");
	const items = entries
		.map((e) => {
			const link = `${base}${entryUrl(e)}`;
			return `    <item>
      <title>${escapeXml(e.data.title)}</title>
      <link>${link}</link>
      <description>${escapeXml(e.rendered?.html ?? "")}</description>
      <author>Gurpreet</author>
      <guid>${link}</guid>
      <pubDate>${rfc822(e.data.date)}</pubDate>
    </item>`;
		})
		.join("\n");
	const lastBuild = entries[0]?.data.date ?? new Date();
	return `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <description>${escapeXml(description)}</description>
    <link>${base}/</link>
    <language>en</language>
    <copyright>Copyright ${new Date().getFullYear()}, Gurpreet Singh</copyright>
    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>
    <generator>Astro</generator>
    <docs>http://cyber.harvard.edu/rss/rss.html</docs>
    <atom:link href="${base}${selfPath}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}

export const rssResponse = (xml: string) =>
	new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
