import { defineConfig } from "tinacms";

// GitHub Actions exposes the branch as GITHUB_REF_NAME; fall back to main.
const branch = process.env.GITHUB_REF_NAME || process.env.HEAD || "main";

// Hugo-era TOML front matter (+++) is kept as-is.
const toml = {
	format: "md",
	frontmatterFormat: "toml",
	frontmatterDelimiters: "+++",
};

const entryFields = [
	{ name: "title", label: "Title", type: "string", isTitle: true, required: true },
	{ name: "date", label: "Date", type: "datetime", required: true },
	{ name: "draft", label: "Draft (not published)", type: "boolean" },
	{ name: "author", label: "Author", type: "string" },
	{ name: "description", label: "Description (optional, for previews)", type: "string" },
	// Free-form tags: type any tag; new ones get their own /tags/<tag>/ page.
	{ name: "tags", label: "Tags", type: "string", list: true },
	{ name: "body", label: "Body", type: "rich-text", isBody: true },
];

const newEntry = () => ({
	title: "New post",
	date: new Date().toISOString(),
	draft: true,
	author: "Gurpreet",
	tags: [],
});

const slugFilename = {
	readonly: false,
	slugify: (values) =>
		(values?.title || "")
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9\s_-]/g, "")
			.replace(/\s+/g, "-"),
};

export default defineConfig({
	branch,
	clientId: process.env.TINA_CLIENT_ID, // from your Tina Cloud project
	token: process.env.TINA_TOKEN, // read-only content token from Tina Cloud

	build: {
		outputFolder: "admin",
		publicFolder: "public",
	},
	media: {
		tina: {
			mediaRoot: "assets",
			publicFolder: "public",
		},
	},
	schema: {
		collections: [
			{
				name: "post",
				label: "Posts",
				path: "content/posts",
				...toml,
				defaultItem: newEntry,
				ui: { filename: slugFilename },
				fields: entryFields,
			},
			{
				name: "musing",
				label: "Musings",
				path: "content/musings",
				...toml,
				defaultItem: newEntry,
				ui: { filename: slugFilename },
				fields: entryFields,
			},
			{
				name: "page",
				label: "Pages (Home intro, About)",
				path: "content",
				...toml,
				match: { include: "{_index,about/_index}" },
				ui: { allowedActions: { create: false, delete: false } },
				fields: entryFields.filter((f) => f.name !== "tags" && f.name !== "author"),
			},
			{
				name: "settings",
				label: "Site settings",
				path: "src/settings",
				format: "json",
				ui: { allowedActions: { create: false, delete: false } },
				fields: [
					{ type: "string", label: "Site title", name: "title" },
					{ type: "string", label: "Site subtitle", name: "subtitle" },
				],
			},
		],
	},
});
