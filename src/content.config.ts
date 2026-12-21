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

// TIL: short "today I learned" notes at /til/<slug>/, with their own feed.
const til = defineCollection({
	loader: glob({ pattern: "*.md", base: "./content/til", generateId: hugoId }),
	schema: entry,
});

// Projects: problem, role and result, listed on /projects/.
const projects = defineCollection({
	loader: glob({ pattern: "*.md", base: "./content/projects", generateId: hugoId }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(), // when the work started (used for ordering)
		period: z.string().optional(), // e.g. "2023 to 2024"
		organization: z.string().optional(), // e.g. "JobGet"
		role: z.string(),
		problem: z.string(),
		result: z.string(),
		links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
		featured: z.boolean().default(false), // shown on the home page
		order: z.number().default(100), // lower comes first
		draft: z.boolean().default(false),
		tags: z.array(z.string()).default([]),
	}),
});

// Single pages: home intro, About, Now, Contact.
const proof = z.object({
	title: z.string(), // e.g. "Software engineer"
	summary: z.string(),
	link: z.string().optional(),
	linkLabel: z.string().optional(),
});

const pages = defineCollection({
	loader: glob({
		pattern: ["_index.md", "about/_index.md", "now.md", "contact.md"],
		base: "./content",
		generateId: ({ entry }) =>
			({ "_index.md": "home", "about/_index.md": "about", "now.md": "now", "contact.md": "contact" })[
				entry
			] ?? entry,
	}),
	schema: entry.extend({
		proof: z.array(proof).default([]), // home page proof points
	}),
});

export const collections = { posts, musings, til, projects, pages };
