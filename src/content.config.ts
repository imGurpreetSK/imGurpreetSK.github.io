import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Content stays where Hugo kept it (content/...), with the same TOML front matter.
// IDs mirror Hugo's URLs: lower-cased path, "/index" dropped, spaces become hyphens.
const hugoId = ({ entry }: { entry: string }) =>
	entry
		.replace(/\.md$/, "")
		.replace(/(^|\/)(_?index)$/, "")
		.replace(/\s+/g, "-")
		.toLowerCase();

const entry = z.object({
	title: z.string(),
	date: z.coerce.date(),
	draft: z.boolean().default(false),
	author: z.string().optional(),
	description: z.string().optional(),
	tags: z.array(z.string()).default([]),
});

const posts = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./content/posts", generateId: hugoId }),
	schema: entry,
});

const musings = defineCollection({
	loader: glob({ pattern: "*.md", base: "./content/musings", generateId: hugoId }),
	schema: entry,
});

// Home intro (content/_index.md) and About (content/about/_index.md).
const pages = defineCollection({
	loader: glob({
		pattern: ["_index.md", "about/_index.md"],
		base: "./content",
		generateId: ({ entry }) => (entry === "_index.md" ? "home" : "about"),
	}),
	schema: entry,
});

export const collections = { posts, musings, pages };
