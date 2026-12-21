// RSS 2.0 at /tags/<tag>/atom.xml: posts with that tag (no musings, no TIL).
// Only tags with at least one post get a feed; /tags/<tag>/ links it under the same rule.
import type { APIRoute, GetStaticPaths } from "astro";
import { getTagMap, type Entry } from "../../../lib/content";
import { renderRss, rssResponse } from "../../../lib/rss";
import { title as SITE_TITLE } from "../../../settings/settings.json";

export const getStaticPaths = (async () => {
	const tags = await getTagMap();
	return [...tags.entries()]
		.map(([tag, entries]) => ({ tag, posts: entries.filter((e) => e.collection === "posts") }))
		.filter(({ posts }) => posts.length > 0)
		.map(({ tag, posts }) => ({ params: { tag }, props: { posts } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ site, params, props }) => {
	const { tag } = params;
	return rssResponse(
		renderRss({
			site: site!,
			title: `${SITE_TITLE}: #${tag}`,
			description: `Posts tagged "${tag}" on gurpreetsk.com`,
			selfPath: `/tags/${tag}/atom.xml`,
			entries: (props as { posts: Entry[] }).posts,
		}),
	);
};
