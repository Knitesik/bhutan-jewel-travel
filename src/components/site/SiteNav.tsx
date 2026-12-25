import { MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { Button, buttonVariants } from "#/components/ui/button";
import { Kbd } from "#/components/ui/kbd";
import { useTheme } from "#/lib/theme-provider.tsx";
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
			className="mr-auto flex items-center gap-2.5 font-semibold tracking-[-0.02em] no-underline max-[460px]:flex-1 max-[460px]:gap-2 max-sm:text-[15px]"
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
				<div
					className={`${wrap} flex flex-wrap items-center gap-1.5 pt-2.5 lg:h-16 lg:flex-nowrap lg:pt-0`}
				>
					<Brand />
					<div className="order-last -mx-3 flex basis-full [scrollbar-width:none] overflow-x-auto lg:order-none lg:mx-0 lg:basis-auto">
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
						className="text-muted-foreground mx-0 font-normal sm:mr-0.5 sm:ml-2"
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
						onClick={themeHandler}
						size="icon-lg"
						variant="outline"
					>
						{dark ? <MoonIcon /> : <SunIcon />}
					</Button>
					<a className={buttonVariants({ size: "lg" })} href="#enquire">
						Plan a trip
					</a>
				</div>
			</nav>
		</>
	);
}
