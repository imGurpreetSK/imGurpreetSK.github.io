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

	// Search in the editor (Tina Cloud search). Indexes titles, tags and the
	// start of each text field; content is re-indexed on build and in `tinacms dev`.
	search: {
		tina: {
			indexerToken: process.env.TINA_SEARCH_TOKEN, // Tina Cloud > project > API tokens (search)
			stopwordLanguages: ["eng"],
		},
		indexBatchSize: 100,
		maxSearchIndexFieldLength: 100,
	},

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
				name: "til",
				label: "TIL",
				path: "content/til",
				...toml,
				defaultItem: () => ({ ...newEntry(), title: "New TIL" }),
				ui: { filename: slugFilename },
				fields: entryFields,
			},
			{
				name: "project",
				label: "Projects",
				path: "content/projects",
				...toml,
				defaultItem: () => ({ title: "New project", date: new Date().toISOString(), draft: true, links: [] }),
				ui: { filename: slugFilename },
				fields: [
					{ name: "title", label: "Title", type: "string", isTitle: true, required: true },
					{ name: "date", label: "Started", type: "datetime", required: true },
					{ name: "period", label: "Period (e.g. 2023 to 2024)", type: "string" },
					{ name: "organization", label: "Organization", type: "string" },
					{ name: "role", label: "My role", type: "string", required: true, ui: { component: "textarea" } },
					{ name: "problem", label: "Problem", type: "string", required: true, ui: { component: "textarea" } },
					{ name: "result", label: "Result", type: "string", required: true, ui: { component: "textarea" } },
					{
						name: "links",
						label: "Links",
						type: "object",
						list: true,
						fields: [
							{ name: "label", label: "Label", type: "string" },
							{ name: "url", label: "URL", type: "string" },
						],
					},
					{ name: "featured", label: "Feature on home page", type: "boolean" },
					{ name: "order", label: "Order (lower first)", type: "number" },
					{ name: "draft", label: "Draft (not published)", type: "boolean" },
					{ name: "tags", label: "Tags", type: "string", list: true },
					{ name: "body", label: "Notes (optional)", type: "rich-text", isBody: true },
				],
			},
			{
				name: "page",
				label: "Pages (Home, About, Now, Contact)",
				path: "content",
				...toml,
				match: { include: "{_index,about/_index,now,contact}" },
				ui: { allowedActions: { create: false, delete: false } },
				fields: [
					...entryFields.filter((f) => !["tags", "author", "body"].includes(f.name)),
					{
						name: "proof",
						label: "Home page proof points",
						type: "object",
						list: true,
						ui: { itemProps: (item) => ({ label: item?.title }) },
						fields: [
							{ name: "title", label: "Title", type: "string" },
							{ name: "summary", label: "Summary", type: "string", ui: { component: "textarea" } },
							{ name: "link", label: "Evidence link", type: "string" },
							{ name: "linkLabel", label: "Link text", type: "string" },
						],
					},
					entryFields.find((f) => f.name === "body"),
				],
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
