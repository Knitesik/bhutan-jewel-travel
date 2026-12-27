import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import CmsPage from "#/components/site/CmsPage";
import { docQuery } from "#/lib/wp/api";

/** Every page and post from WordPress, at the same address it had there. */
export const Route = createFileRoute("/$")({
	loader: async ({ context, params }) => {
		const path = `/${(params._splat ?? "").replace(/^\/+|\/+$/gu, "")}`;
		const found = await context.queryClient.ensureQueryData(docQuery(path));
		if (found.type === "redirect") {
			throw redirect({ href: found.to, statusCode: 301 });
		}
		if (found.type === "missing") {
			throw notFound();
		}
		const { doc } = found;
		return {
			path,
			title: doc.title,
			description: doc.description,
			image: doc.image?.src,
		};
	},
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{ title: `${loaderData.title} | Bhutan Jewel Travel` },
					{ name: "description", content: loaderData.description },
					{ property: "og:title", content: loaderData.title },
					{ property: "og:description", content: loaderData.description },
					...(loaderData.image
						? [{ property: "og:image", content: loaderData.image }]
						: []),
				]
			: [],
	}),
	component: Page,
});

function Page() {
	const { path } = Route.useLoaderData();
	const { data } = useSuspenseQuery(docQuery(path));
	// Keyed so scroll animations and form state start fresh on each page.
	return data.type === "doc" ? <CmsPage doc={data.doc} key={path} /> : null;
}
