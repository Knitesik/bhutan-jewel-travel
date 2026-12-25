import { SITE } from "#/data/bjt";
import { useIsClient } from "#/hooks/use-is-client.ts";
import { useTheme } from "#/lib/theme-provider.tsx";
import { cn } from "#/lib/utils";
import { Segmented } from "./fields";
import { Brand } from "./SiteNav";
import { wrap } from "./styles";

const columns: [string, [string, string][]][] = [
	[
		"Trips",
		[
			["All itineraries", `${SITE}/bhutan-tour-itineraries/`],
			["Trekking", `${SITE}/tour-packages/trekking-in-bhutan/`],
			["Festivals", `${SITE}/tour-packages/festivals-of-bhutan/`],
			["Car rental", `${SITE}/bhutan-rental-services/`],
		],
	],
	[
		"Plan",
		[
			["Visa", `${SITE}/bhutan-travel-visa/`],
			[
				"Travel requirements",
				`${SITE}/trip-planner/bhutan-travel-requirements/`,
			],
			["Flights", `${SITE}/flights-to-bhutan/`],
			["Blog", `${SITE}/blog/`],
		],
	],
	[
		"Follow",
		[
			["Instagram", "https://www.instagram.com/bhutanjeweltravel/"],
			["Facebook", "https://www.facebook.com/BhutanJewelTravel/"],
			["YouTube", "https://www.youtube.com/user/BhutanJewelTravel"],
			["X", "https://twitter.com/bhutantrips"],
		],
	],
];

export default function SiteFooter() {
	const isClient = useIsClient();

	const { theme, setTheme } = useTheme();
	return (
		<footer className="border-t">
			<div
				className={cn(
					wrap,
					"grid grid-cols-2 gap-8 pt-14 pb-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]"
				)}
				data-reveal-group
			>
				<div className="col-span-full md:col-span-1">
					<Brand />
					<p className="text-muted-foreground mt-3.5 max-w-[34ch]">
						Gaa Phel Shopping Center, Chorten Lam, Thimphu, Bhutan
					</p>
				</div>
				{columns.map(([title, links]) => (
					<div key={title}>
						<h3 className="mb-2 text-[15px] font-semibold">{title}</h3>
						<ul>
							{links.map(([label, href]) => (
								<li key={label}>
									<a
										className="text-muted-foreground hover:text-foreground block py-1.5 text-[15px] no-underline"
										href={href}
									>
										{label}
									</a>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
			{isClient && (
				<div
					className={cn(
						wrap,
						"text-muted-foreground flex flex-wrap items-center justify-between gap-4 border-t pt-5 pb-8 text-sm"
					)}
				>
					<span>
						© {new Date().getFullYear()} Bhutan Jewel Travel. Registered tour
						and trek operator.
					</span>
					<Segmented
						className="w-auto"
						label="Theme"
						// biome-ignore lint/performance/noJsxPropsBind: Skip
						onChange={(v) => setTheme(v === "system" ? "system" : v)}
						options={[
							["system", "System"],
							["dark", "Dark"],
							["light", "Light"],
						]}
						value={theme || "system"}
					/>
				</div>
			)}{" "}
		</footer>
	);
}
