// RSS 2.0 at /musings/atom.xml: musings only. They stay out of the main /atom.xml.
import type { APIRoute } from "astro";
import { getMusings } from "../../lib/content";
import { renderRss, rssResponse } from "../../lib/rss";
import { title as SITE_TITLE } from "../../settings/settings.json";

export const GET: APIRoute = async ({ site }) =>
	rssResponse(
		renderRss({
			site: site!,
			title: `${SITE_TITLE}: Musings`,
			description: "Musings from gurpreetsk.com",
			selfPath: "/musings/atom.xml",
			entries: await getMusings(),
		}),
	);
