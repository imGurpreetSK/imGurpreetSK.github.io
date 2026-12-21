// RSS 2.0 at /atom.xml (the name Hugo used), posts only, full content.
// guid = post URL, exactly as before, so feed readers don't re-list old posts.
import type { APIRoute } from "astro";
import { getPosts } from "../lib/content";
import { renderRss, rssResponse } from "../lib/rss";
import { title as SITE_TITLE } from "../settings/settings.json";

export const GET: APIRoute = async ({ site }) =>
	rssResponse(
		renderRss({
			site: site!,
			title: SITE_TITLE,
			description: SITE_TITLE,
			selfPath: "/atom.xml",
			entries: await getPosts(),
		}),
	);
