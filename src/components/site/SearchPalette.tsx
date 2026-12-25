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
import { PL, places, rows, SITE, TP, tours, ways } from "#/data/bjt";

/** Label, hint, link, and the tour to open when it's a tour. */
type Item = [string, string, string, string?];

const groups: [string, Item[]][] = [
	["Tours", tours.map((t): Item => [t.name, `${t.n} nights`, "#tours", t.id])],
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
			["Estimate government fees", "", "#costs"],
			["Visa steps", "", "#costs"],
			["Best time to visit", "", "#seasons"],
			["Flights to Bhutan", "", `${SITE}/flights-to-bhutan/`],
			["Questions and answers", "", "#faq"],
			["Contact us", "", "#enquire"],
		],
	],
];

/** Plain substring match, so "haa" finds Haa and not every name with h, a and a in it. */
const matchWords = (value: string, search: string) =>
	value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;

interface Props {
	onOpenChange: (open: boolean) => void;
	onPickTour: (id: string) => void;
	open: boolean;
}

export default function SearchPalette({
	open,
	onOpenChange,
	onPickTour,
}: Props) {
	const go = ([, , href, tour]: Item) => {
		onOpenChange(false);
		if (tour) {
			onPickTour(tour);
		}
		if (href.startsWith("#")) {
			document.querySelector(href)?.scrollIntoView();
		} else {
			window.location.href = href;
		}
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
				<CommandInput placeholder="Search tours, places and planning" />
				<CommandList className="max-h-[min(380px,52vh)]">
					<CommandEmpty>
						No matches. Try a valley, a month or “visa”.
					</CommandEmpty>
					{groups.map(([heading, items]) => (
						<CommandGroup heading={heading} key={heading}>
							{items.map((item) => (
								<CommandItem
									key={item[0] + item[2]}
									onSelect={() => go(item)}
									value={`${item[0]} ${heading}`}
								>
									{item[0]}
									{item[1] ? (
										<CommandShortcut>{item[1]}</CommandShortcut>
									) : null}
								</CommandItem>
							))}
						</CommandGroup>
					))}
				</CommandList>
			</Command>
		</CommandDialog>
	);
}
