// Sitemap at /sitemap.xml, the URL search engines already know.
import type { APIRoute } from "astro";
import { entryUrl, getMusings, getPosts, getTagMap, getTils, type Entry } from "../lib/content";

export const GET: APIRoute = async ({ site }) => {
	const base = site!.href.replace(/\/$/, "");
	const posts = await getPosts();
	const musings = await getMusings();
	const tags = await getTagMap();
	const tils = await getTils();
	const newest = (list: Entry[]) => list[0]?.data.date;

	const urls: { loc: string; lastmod?: Date }[] = [
		{ loc: "/", lastmod: newest(posts) },
		{ loc: "/about/" },
		{ loc: "/posts/", lastmod: newest(posts) },
		...posts.map((p) => ({ loc: entryUrl(p), lastmod: p.data.date })),
		{ loc: "/musings/", lastmod: newest(musings) },
		...musings.map((m) => ({ loc: entryUrl(m), lastmod: m.data.date })),
		{ loc: "/til/", lastmod: newest(tils) },
		...tils.map((t) => ({ loc: entryUrl(t), lastmod: t.data.date })),
		{ loc: "/projects/" },
		{ loc: "/now/" },
		{ loc: "/contact/" },
		{ loc: "/tags/" },
		...[...tags.entries()].map(([tag, entries]) => ({ loc: `/tags/${tag}/`, lastmod: newest(entries) })),
	];

	const body = urls
		.map(
			({ loc, lastmod }) =>
				`  <url>\n    <loc>${base}${loc}</loc>\n${lastmod ? `    <lastmod>${lastmod.toISOString()}</lastmod>\n` : ""}  </url>`,
		)
		.join("\n");

	return new Response(
		`<?xml version="1.0" encoding="utf-8" standalone="yes"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
		{ headers: { "Content-Type": "application/xml; charset=utf-8" } },
	);
};
