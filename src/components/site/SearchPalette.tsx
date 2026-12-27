import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import {
	Command,
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandShortcut,
} from "#/components/ui/command";
import { IT, PL, places, rows, TP, tours, ways } from "#/data/bjt";
import { entriesQuery } from "#/lib/wp/api";

/** Label, hint, link. */
type Item = [string, string, string];

const curated: [string, Item[]][] = [
	["Tours", tours.map((t): Item => [t.name, `${t.n} nights`, IT + t.url])],
	["Places", places.map((p): Item => [p[0], "", PL + p[3]])],
	[
		"Trip types",
		[
			...ways.map((w): Item => [w[0], "", TP + w[4]]),
			...rows.map((r): Item => [r[0], "", TP + r[2]]),
		],
	],
	[
		"Planning",
		[
			["Estimate government fees", "", "/#costs"],
			["Best time to visit", "", "/#seasons"],
			["Visa", "", "/trip-planner/bhutan-travel-visa"],
			["Flights to Bhutan", "", "/trip-planner/flights-to-bhutan"],
			["Questions and answers", "", "/#faq"],
			["Contact us", "", "/contact-us"],
		],
	],
];

/** Plain substring match, so "haa" finds Haa and not every name with h, a and a in it. */
const matchWords = (value: string, search: string) =>
	value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;

interface Props {
	onOpenChange: (open: boolean) => void;
	open: boolean;
}

export default function SearchPalette({ open, onOpenChange }: Props) {
	const router = useRouter();
	// The full list of pages is only fetched once someone opens search.
	const { data: entries } = useQuery({ ...entriesQuery, enabled: open });
	const taken = new Set(curated.flatMap(([, items]) => items.map((i) => i[2])));
	const groups: [string, Item[]][] = [
		...curated,
		[
			"All pages",
			(entries ?? [])
				.filter((e) => e.kind === "page" && !taken.has(e.path))
				.map((e): Item => [e.title, "", e.path]),
		],
		[
			"Blog",
			(entries ?? [])
				.filter((e) => e.kind === "post")
				.map((e): Item => [e.title, "", e.path]),
		],
	];

	const go = ([, , href]: Item) => {
		onOpenChange(false);
		router.navigate({ href });
	};

	return (
		<CommandDialog
			description="Find a tour, a place or a planning topic"
			onOpenChange={onOpenChange}
			open={open}
			title="Search"
		>
			{/* cmdk's input, list and items read their state from this root */}
			<Command filter={matchWords}>
				<CommandInput placeholder="Search tours, places, planning and the blog" />
				<CommandList className="max-h-[min(420px,56vh)]">
					<CommandEmpty>
						No matches. Try a valley, a month or “visa”.
					</CommandEmpty>
					{groups.map(([heading, items]) =>
						items.length ? (
							<CommandGroup heading={heading} key={heading}>
								{items.map((item) => (
									<CommandItem
										key={item[0] + item[2]}
										onSelect={() => go(item)}
										value={`${item[0]} ${heading} ${item[2]}`}
									>
										{item[0]}
										{item[1] ? (
											<CommandShortcut>{item[1]}</CommandShortcut>
										) : null}
									</CommandItem>
								))}
							</CommandGroup>
						) : null
					)}
				</CommandList>
			</Command>
		</CommandDialog>
	);
}
