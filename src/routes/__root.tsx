import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useCallback, useEffect, useState } from "react";
import RouteProgress from "#/components/site/RouteProgress";
import SearchPalette from "#/components/site/SearchPalette";
import SiteFooter from "#/components/site/SiteFooter";
import SiteLink from "#/components/site/SiteLink";
import SiteNav from "#/components/site/SiteNav";
import { h2, lead, section, wrap } from "#/components/site/styles";
import { buttonVariants } from "#/components/ui/button";
import { ThemeProvider, useTheme } from "#/lib/theme-provider.tsx";
import { cn } from "#/lib/utils";
import { navQuery } from "#/lib/wp/api";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	// The menu is not worth failing a page over, so a CMS outage only empties the dropdowns.
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(navQuery).catch(() => undefined),
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Bhutan Jewel Travel | Tours and treks from Thimphu",
			},
			{
				name: "description",
				content:
					"Family-owned tour operator in Thimphu, Bhutan. Compare itineraries, check the best months, estimate government fees and visa costs, and ask for a price.",
			},
		],
		links: [
			{
				rel: "icon",
				href: "/img/logo.png",
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous",
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap",
			},
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
	component: RootLayout,
	notFoundComponent: NotFound,
});

/** Navigation, footer and search around every page. */
function RootLayout() {
	const { theme } = useTheme();
	const [searching, setSearching] = useState(false);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setSearching((v) => !v);
			}
		};
		addEventListener("keydown", onKey);
		return () => removeEventListener("keydown", onKey);
	}, []);

	const searchHandler = useCallback(() => setSearching(true), []);

	return (
		<>
			<RouteProgress />
			<SiteNav dark={theme === "dark"} onSearch={searchHandler} />
			<Outlet />
			<SiteFooter />
			<SearchPalette onOpenChange={setSearching} open={searching} />
		</>
	);
}

function NotFound() {
	return (
		<main className={cn(section, "border-b")}>
			<div className={cn(wrap, "grid justify-items-start gap-5")}>
				<p className="text-muted-foreground text-sm">Page not found</p>
				<h1 className={h2}>That path doesn’t lead anywhere</h1>
				<p className={lead}>
					The page may have moved when we rebuilt the site. Try search, or start
					from one of these.
				</p>
				<div className="flex flex-wrap gap-2.5">
					<SiteLink className={buttonVariants({ size: "lg" })} href="/">
						Home
					</SiteLink>
					<SiteLink
						className={buttonVariants({ size: "lg", variant: "outline" })}
						href="/bhutan-tour-itineraries"
					>
						Tour itineraries
					</SiteLink>
					<SiteLink
						className={buttonVariants({ size: "lg", variant: "outline" })}
						href="/contact-us"
					>
						Ask us
					</SiteLink>
				</div>
			</div>
		</main>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html
			className="scroll-pt-20 scroll-smooth motion-reduce:scroll-auto"
			lang="en"
			suppressHydrationWarning
		>
			<head>
				<HeadContent />
			</head>
			<body className="overflow-x-clip font-sans text-base leading-normal antialiased">
				<ThemeProvider defaultTheme={"light"}>{children}</ThemeProvider>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
