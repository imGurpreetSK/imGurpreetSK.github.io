// JSON Feed (version 1) at /feed.json, posts only.
// Item id = SHA-1 of the title, as the Hugo theme generated it, so readers keep their read state.
import type { APIRoute } from "astro";
import { entryUrl, getPosts, plainText, sha1 } from "../lib/content";
import { title as SITE_TITLE } from "../settings/settings.json";

export const GET: APIRoute = async ({ site }) => {
	const base = site!.href.replace(/\/$/, "");
	const author = { name: "Gurpreet", url: `${base}/` };
	const posts = await getPosts();
	const feed = {
		version: "https://jsonfeed.org/version/1",
		title: SITE_TITLE,
		home_page_url: `${base}/`,
		feed_url: `${base}/feed.json`,
		description: SITE_TITLE,
		favicon: `${base}/assets/favicon.ico`,
		expired: false,
		author,
		items: posts.map((p) => {
			const html = p.rendered?.html ?? "";
			return {
				id: sha1(p.data.title),
				title: p.data.title,
				summary: p.data.description ?? "",
				content_text: plainText(html),
				content_html: html,
				url: `${base}${entryUrl(p)}`,
				date_published: p.data.date.toISOString(),
				date_modified: p.data.date.toISOString(),
				author,
			};
		}),
	};
	return new Response(JSON.stringify(feed, null, 2), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
