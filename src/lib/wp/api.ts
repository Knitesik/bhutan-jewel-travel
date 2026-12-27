// Server functions and query options for the WordPress content.

import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { entries, latestPosts, nav, resolve } from "./store";

export type { Block, Card, Img, LinkItem } from "./clean";
export type { Doc, Entry, NavSection, Resolved } from "./store";

const cache = () =>
	setResponseHeader(
		"cache-control",
		"public, max-age=60, stale-while-revalidate=600"
	);

export const getDoc = createServerFn({ method: "GET" })
	.validator((path: string) => path)
	.handler(({ data }) => {
		cache();
		return resolve(data);
	});

export const getEntries = createServerFn({ method: "GET" }).handler(() => {
	cache();
	return entries();
});

export const docQuery = (path: string) =>
	queryOptions({
		queryKey: ["wp", "doc", path],
		queryFn: () => getDoc({ data: path }),
		staleTime: 5 * 60 * 1000,
	});

export const entriesQuery = queryOptions({
	queryKey: ["wp", "entries"],
	queryFn: () => getEntries(),
	staleTime: 5 * 60 * 1000,
});

export const getNav = createServerFn({ method: "GET" }).handler(() => {
	cache();
	return nav();
});

export const navQuery = queryOptions({
	queryKey: ["wp", "nav"],
	queryFn: () => getNav(),
	staleTime: 10 * 60 * 1000,
});

export const getLatestPosts = createServerFn({ method: "GET" })
	.validator((limit: number) => limit)
	.handler(({ data }) => {
		cache();
		return latestPosts(data);
	});

export const latestPostsQuery = (limit: number) =>
	queryOptions({
		queryKey: ["wp", "latest", limit],
		queryFn: () => getLatestPosts({ data: limit }),
		staleTime: 5 * 60 * 1000,
	});
