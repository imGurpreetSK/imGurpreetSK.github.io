import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";

// External links open in a new tab, matching the old Hugo render-link hook:
// any http(s) link or PDF gets target="_blank" rel="noopener".
const externalLinksInNewTab = {
	name: "external-links-in-new-tab",
	element: {
		filter: ["a"],
		visit(node, ctx) {
			const href = node.properties?.href;
			if (typeof href !== "string") return;
			const isRemote = href.startsWith("http") || href.toLowerCase().includes(".pdf");
			if (!isRemote) return;
			ctx.setProperty(node, "target", "_blank");
			ctx.setProperty(node, "rel", "noopener");
		},
	},
};

// https://astro.build/config
export default defineConfig({
	// These three were posts before /til/ existed; old links keep working via redirect pages.
	redirects: {
		"/posts/til_decimal_min_value": "/til/til_decimal_min_value/",
		"/posts/kotlin-array-concatenation": "/til/kotlin-array-concatenation/",
		"/posts/til_gradle_best_practices": "/til/til_gradle_best_practices/",
	},
	site: "https://www.gurpreetsk.com",
	base: "/",
	trailingSlash: "ignore",
	build: {
		format: "directory",
	},
	markdown: {
		processor: satteri({
			hastPlugins: [externalLinksInNewTab],
		}),
		shikiConfig: {
			// Code follows the reader's system light/dark setting (see global.css).
			themes: {
				light: "github-light",
				dark: "github-dark",
			},
		},
	},
	compressHTML: true,
});
