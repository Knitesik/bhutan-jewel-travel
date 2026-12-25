import { MenuIcon, MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button, buttonVariants } from "#/components/ui/button";
import { Kbd } from "#/components/ui/kbd";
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
import { wrap } from "./styles";

const links = [
	["Tours", "#tours"],
	["Places", "#places"],
	["Ways to travel", "#ways"],
	["When to go", "#seasons"],
	["Costs and visa", "#costs"],
	["About", "#about"],
];

interface Props {
	dark: boolean;
	onSearch: () => void;
}

export function Brand() {
	return (
		<a
			className="mr-auto flex min-w-0 items-center gap-2.5 font-semibold tracking-[-0.02em] no-underline max-[460px]:gap-2 max-sm:text-[15px]"
			href="#top"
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
		</a>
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
	// The sheet locks page scrolling while open, so jump to the section once it has closed.
	const target = useRef<string | null>(null);

	const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
		e.preventDefault();
		target.current = e.currentTarget.getAttribute("href");
		setOpen(false);
	};

	return (
		<Sheet
			onOpenChange={setOpen}
			onOpenChangeComplete={(isOpen) => {
				if (!isOpen && target.current) {
					document.querySelector(target.current)?.scrollIntoView();
					target.current = null;
				}
			}}
			open={open}
		>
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
			<SheetContent className="w-[min(320px,85vw)]" side="right">
				<SheetHeader>
					<SheetTitle>Menu</SheetTitle>
				</SheetHeader>
				<nav aria-label="Sections" className="grid px-3">
					{links.map(([label, href]) => (
						<a
							className="hover:bg-muted rounded-2xl px-3 py-3 text-lg font-medium no-underline"
							href={href}
							key={href}
							onClick={go}
						>
							{label}
						</a>
					))}
				</nav>
				<SheetFooter>
					<Button onClick={onToggleTheme} size="lg" variant="outline">
						{dark ? <SunIcon /> : <MoonIcon />}
						{dark ? "Switch to light theme" : "Switch to dark theme"}
					</Button>
					<a
						className={buttonVariants({ size: "lg" })}
						href="#enquire"
						onClick={go}
					>
						Plan a trip
					</a>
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
			<a
				className="bg-brand text-brand-foreground block px-4 py-2 text-center text-sm no-underline"
				href="#costs"
			>
				Bhutan’s US$100 nightly fee is confirmed until 31 December 2029.{" "}
				<b className="font-medium underline underline-offset-3">
					See what you’d pay
				</b>
			</a>
			<nav className="bg-background/88 sticky top-0 z-20 border-b backdrop-blur-md">
				<div className={cn(wrap, "flex h-16 items-center gap-2")}>
					<Brand />
					<div className="hidden lg:flex">
						{links.map(([label, href]) => (
							<a
								className="text-muted-foreground hover:text-foreground flex-none rounded-md px-3 py-2.5 text-[15px] no-underline"
								href={href}
								key={href}
							>
								{label}
							</a>
						))}
					</div>
					<Button
						aria-label="Search the site"
						className="text-muted-foreground font-normal max-sm:w-10 max-sm:px-0 sm:ml-2"
						onClick={onSearch}
						size="lg"
						variant="outline"
					>
						<SearchIcon />
						<span className="max-sm:hidden">Search</span>
						<Kbd className="max-sm:hidden">⌘K</Kbd>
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
					<a
						className={cn(buttonVariants({ size: "lg" }), "max-lg:hidden")}
						href="#enquire"
					>
						Plan a trip
					</a>
					<MobileMenu dark={dark} onToggleTheme={themeHandler} />
				</div>
			</nav>
		</>
	);
}
