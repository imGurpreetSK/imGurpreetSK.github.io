// RSS 2.0 at /atom.xml (the name Hugo used), posts only, full content.
// guid = post URL, exactly as before, so feed readers don't re-list old posts.
import type { APIRoute } from "astro";
import { entryUrl, escapeXml, getPosts } from "../lib/content";
import { title as SITE_TITLE } from "../settings/settings.json";

const rfc822 = (d: Date) => d.toUTCString().replace("GMT", "+0000");

export const GET: APIRoute = async ({ site }) => {
	const base = site!.href.replace(/\/$/, "");
	const posts = await getPosts();
	const items = posts
		.map((p) => {
			const link = `${base}${entryUrl(p)}`;
			return `    <item>
      <title>${escapeXml(p.data.title)}</title>
      <link>${link}</link>
      <description>${escapeXml(p.rendered?.html ?? "")}</description>
      <author>Gurpreet</author>
      <guid>${link}</guid>
      <pubDate>${rfc822(p.data.date)}</pubDate>
    </item>`;
		})
		.join("\n");
	const lastBuild = posts[0]?.data.date ?? new Date();
	const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <description>${escapeXml(SITE_TITLE)}</description>
    <link>${base}/</link>
    <language>en</language>
    <copyright>Copyright ${new Date().getFullYear()}, Gurpreet Singh</copyright>
    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>
    <generator>Astro</generator>
    <docs>http://cyber.harvard.edu/rss/rss.html</docs>
    <atom:link href="${base}/atom.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
	return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
