// RSS 2.0 at /til/atom.xml: TIL entries only. They stay out of the main /atom.xml.
import type { APIRoute } from "astro";
import { getTils } from "../../lib/content";
import { renderRss, rssResponse } from "../../lib/rss";
import { title as SITE_TITLE } from "../../settings/settings.json";

export const GET: APIRoute = async ({ site }) =>
	rssResponse(
		renderRss({
			site: site!,
			title: `${SITE_TITLE}: TIL`,
			description: "Today I learned: short notes from gurpreetsk.com",
			selfPath: "/til/atom.xml",
			entries: await getTils(),
		}),
	);
