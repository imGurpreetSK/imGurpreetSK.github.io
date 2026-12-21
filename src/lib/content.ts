import { getCollection, type CollectionEntry } from "astro:content";
import { createHash } from "node:crypto";

export type Entry = CollectionEntry<"posts"> | CollectionEntry<"musings"> | CollectionEntry<"til">;
export type Project = CollectionEntry<"projects">;

// Drafts show while running `astro dev` and never in a build.
const visible = (e: { data: { draft: boolean } }) => import.meta.env.DEV || !e.data.draft;

const newestFirst = (a: Entry, b: Entry) => b.data.date.valueOf() - a.data.date.valueOf();

export async function getPosts() {
	return (await getCollection("posts", visible)).sort(newestFirst);
}

export async function getMusings() {
	return (await getCollection("musings", visible)).sort(newestFirst);
}

export async function getTils() {
	return (await getCollection("til", visible)).sort(newestFirst);
}

// Projects: by `order`, then newest first.
export async function getProjects() {
	return (await getCollection("projects", visible)).sort(
		(a, b) => a.data.order - b.data.order || b.data.date.valueOf() - a.data.date.valueOf(),
	);
}

export const entryUrl = (e: Entry) => `/${e.collection}/${e.id}/`;

// Posts written as TILs before /til/ existed: tagged "til" or titled "TIL: ...".
// /til/ lists them as "Earlier TILs"; the home page leaves them out.
export const isTilPost = (p: Entry) =>
	p.data.tags.some((t) => tagSlug(t) === "til") || /^TIL:/i.test(p.data.title);

// Same as Hugo's urlize for tags: lower case, spaces become hyphens.
export const tagSlug = (tag: string) => tag.trim().toLowerCase().replace(/\s+/g, "-");

export const tagUrl = (tag: string) => `/tags/${tagSlug(tag)}/`;

// Tag pages list posts, musings and TIL entries (Hugo's taxonomy covered every section).
// Per-tag feeds filter this down to posts only.
export async function getTagMap() {
	const all = [...(await getPosts()), ...(await getMusings()), ...(await getTils())].sort(newestFirst);
	const map = new Map<string, Entry[]>();
	for (const e of all) {
		for (const tag of e.data.tags) {
			const key = tagSlug(tag);
			if (!map.has(key)) map.set(key, []);
			map.get(key)!.push(e);
		}
	}
	return new Map([...map.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

export function formatDate(date: Date) {
	return date.toLocaleDateString("en-us", { year: "numeric", month: "short", day: "numeric" });
}

const stripTags = (html: string) =>
	html
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, " ")
		.trim();

export const plainText = (html = "") => stripTags(html);

// Like Hugo's .Summary: the opening text, cut near 160 characters.
export function excerpt(html = "", max = 160) {
	const text = stripTags(html);
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

export const sha1 = (s: string) => createHash("sha1").update(s).digest("hex");

export const escapeXml = (s: string) =>
	s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
