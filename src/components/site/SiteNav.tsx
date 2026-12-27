import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import {
	ArrowRightIcon,
	MenuIcon,
	MoonIcon,
	SearchIcon,
	SunIcon,
} from "lucide-react";
import { useState } from "react";
import { Button, buttonVariants } from "#/components/ui/button";
import { Kbd } from "#/components/ui/kbd";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "#/components/ui/navigation-menu";
import {
	Sheet,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";
import { useTheme } from "#/lib/theme-provider.tsx";
import { cn } from "#/lib/utils";
import type { NavSection } from "#/lib/wp/api";
import { navQuery } from "#/lib/wp/api";
import SiteLink from "./SiteLink";
import { wrap } from "./styles";

/** Shown until the CMS answers, and if it never does. */
const fallback: NavSection[] = [
	["Tours", "/bhutan-tour-itineraries"],
	["Places", "/places-to-visit-in-bhutan"],
	["Ways to travel", "/tour-packages"],
	["Plan your trip", "/trip-planner"],
	["About Bhutan", "/about-bhutan"],
].map(([label, path]) => ({ label, path, children: [] }));

const blog = { label: "Blog", path: "/blog", children: [] };

interface Props {
	dark: boolean;
	onSearch: () => void;
}

export function Brand() {
	return (
		<SiteLink
			className="mr-auto flex min-w-0 items-center gap-2.5 font-semibold tracking-[-0.02em] no-underline max-[460px]:gap-2 max-sm:text-[15px]"
			href="/"
		>
			<img
				alt=""
				className="size-10 flex-none"
				height={40}
				src="/img/logo.png"
				width={40}
			/>
			<span className="whitespace-nowrap max-[460px]:leading-tight max-[460px]:whitespace-normal">
				Bhutan Jewel Travel
			</span>
		</SiteLink>
	);
}

function useSections() {
	const { data } = useQuery(navQuery);
	return [...(data ?? fallback), blog];
}

const isIn = (pathname: string, path: string) =>
	pathname === path || pathname.startsWith(`${path}/`);

const linkClass =
	"text-muted-foreground hover:text-foreground data-[current=true]:text-foreground flex-none rounded-md px-3 py-2.5 text-[15px] no-underline";

/** Section links with a panel of the pages under each, for wide screens. */
function DesktopLinks() {
	const sections = useSections();
	const { pathname } = useLocation();
	return (
		<NavigationMenu className="hidden flex-none lg:flex">
			<NavigationMenuList>
				{sections.map((s) =>
					s.children.length ? (
						<NavigationMenuItem key={s.path}>
							<NavigationMenuTrigger
								className={cn(
									linkClass,
									"h-auto w-auto rounded-md bg-transparent font-normal hover:bg-transparent focus:bg-transparent data-open:bg-transparent data-popup-open:bg-transparent"
								)}
								data-current={isIn(pathname, s.path)}
							>
								{s.label}
							</NavigationMenuTrigger>
							<NavigationMenuContent className="w-[min(560px,90vw)] p-2">
								<NavigationMenuPrimitive.Link
									className="hover:bg-muted group flex items-center justify-between rounded-xl px-3 py-2.5 font-semibold no-underline"
									render={<SiteLink href={s.path} />}
								>
									All of {s.label.toLowerCase()}
									<ArrowRightIcon className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
								</NavigationMenuPrimitive.Link>
								<ul className="mt-1 grid gap-x-1 border-t pt-1 sm:grid-cols-2">
									{s.children.map((c) => (
										<li key={c.path}>
											<NavigationMenuPrimitive.Link
												className="text-muted-foreground hover:bg-muted hover:text-foreground block rounded-xl px-3 py-2 text-[15px] leading-snug no-underline"
												render={<SiteLink href={c.path} />}
											>
												{c.title}
											</NavigationMenuPrimitive.Link>
										</li>
									))}
								</ul>
							</NavigationMenuContent>
						</NavigationMenuItem>
					) : (
						<NavigationMenuItem key={s.path}>
							<SiteLink
								className={linkClass}
								data-current={isIn(pathname, s.path)}
								href={s.path}
							>
								{s.label}
							</SiteLink>
						</NavigationMenuItem>
					)
				)}
			</NavigationMenuList>
		</NavigationMenu>
	);
}

/** The section links, theme switch and enquiry button, in a sheet for small screens. */
function MobileMenu({
	dark,
	onToggleTheme,
}: {
	dark: boolean;
	onToggleTheme: () => void;
}) {
	const [open, setOpen] = useState(false);
	const sections = useSections();
	const close = () => setOpen(false);

	return (
		<Sheet onOpenChange={setOpen} open={open}>
			<SheetTrigger
				render={
					<Button
						aria-label="Open menu"
						className="lg:hidden"
						size="icon-lg"
						variant="outline"
					/>
				}
			>
				<MenuIcon />
			</SheetTrigger>
			<SheetContent className="w-[min(340px,88vw)]" side="right">
				<SheetHeader>
					<SheetTitle>Menu</SheetTitle>
				</SheetHeader>
				<nav aria-label="Sections" className="grid overflow-y-auto px-3">
					<SiteLink
						className="hover:bg-muted rounded-2xl px-3 py-3 text-lg font-medium no-underline"
						href="/"
						onClick={close}
					>
						Home
					</SiteLink>
					{sections.map((s) => (
						<SiteLink
							className="hover:bg-muted rounded-2xl px-3 py-3 text-lg font-medium no-underline"
							href={s.path}
							key={s.path}
							onClick={close}
						>
							{s.label}
						</SiteLink>
					))}
				</nav>
				<SheetFooter>
					<Button onClick={onToggleTheme} size="lg" variant="outline">
						{dark ? <SunIcon /> : <MoonIcon />}
						{dark ? "Switch to light theme" : "Switch to dark theme"}
					</Button>
					<SiteLink
						className={buttonVariants({ size: "lg" })}
						href="/contact-us"
						onClick={close}
					>
						Plan a trip
					</SiteLink>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}

export default function SiteNav({ dark, onSearch }: Props) {
	const { setTheme } = useTheme();

	function themeHandler() {
		setTheme(dark ? "light" : "dark");
	}
	return (
		<>
			<SiteLink
				className="bg-brand text-brand-foreground block px-4 py-2 text-center text-sm no-underline"
				href="/#costs"
			>
				Bhutan’s US$100 nightly fee is confirmed until 31 December 2029.{" "}
				<b className="font-medium underline underline-offset-3">
					See what you’d pay
				</b>
			</SiteLink>
			<nav className="bg-background/88 sticky top-0 z-20 border-b backdrop-blur-md">
				<div className={cn(wrap, "flex h-16 items-center gap-2")}>
					<Brand />
					<DesktopLinks />
					<Button
						aria-label="Search the site"
						className="text-muted-foreground font-normal max-sm:w-10 max-sm:px-0 sm:ml-2 lg:max-xl:w-10 lg:max-xl:px-0"
						onClick={onSearch}
						size="lg"
						variant="outline"
					>
						<SearchIcon />
						<span className="max-sm:hidden lg:max-xl:hidden">Search</span>
						<Kbd className="max-sm:hidden lg:max-xl:hidden">⌘K</Kbd>
					</Button>
					<Button
						aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
						className="max-lg:hidden"
						onClick={themeHandler}
						size="icon-lg"
						variant="outline"
					>
						{dark ? <MoonIcon /> : <SunIcon />}
					</Button>
					<SiteLink
						className={cn(buttonVariants({ size: "lg" }), "max-lg:hidden")}
						href="/contact-us"
					>
						Plan a trip
					</SiteLink>
					<MobileMenu dark={dark} onToggleTheme={themeHandler} />
				</div>
			</nav>
		</>
	);
}
