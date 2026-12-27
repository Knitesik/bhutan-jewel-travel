import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { buttonVariants } from "#/components/ui/button";
import { WHATSAPP } from "#/data/bjt";
import { cn } from "#/lib/utils";
import SiteLink from "./SiteLink";
import { h2, head, lead, section, wrap } from "./styles";

const faqs = [
	[
		"Do I need a visa?",
		"Most visitors do, and we apply for it from Thimphu. Indian nationals need a permit instead, using a passport or voter ID card. Visitors from Bangladesh and the Maldives can get a visa on arrival, though applying ahead is faster.",
	],
	[
		"How do I get there?",
		"Two airlines fly to Paro: Druk Air, the national carrier, and Bhutan Airlines. Connections run through Bangkok, Singapore, Kathmandu, Dhaka, Delhi, Kolkata, Guwahati and Bagdogra. We can book the tickets for you.",
	],
	[
		"Why don’t you list tour prices?",
		"The price depends on your dates, group size, hotels and route. Tell us what you want and we’ll send a private quote. We run standard and luxury tours, and most are all-inclusive.",
	],
	[
		"How hard is the Tiger’s Nest hike?",
		"Plan on four to five hours up and back at an easy pace, starting early to avoid the heat. There’s tea and a clear view of the monastery at the halfway point.",
	],
	[
		"Do children pay the nightly fee?",
		"Children under 6 pay nothing. From 6 to 11 they pay half. From 12 they pay the full adult fee.",
	],
	[
		"Can I change the itinerary?",
		"Yes. Add a hiking day, stay longer in one valley, or time the trip for a festival. We’ll adjust the route with you.",
	],
];

export function About() {
	return (
		<section className={cn(section, "pt-0")} id="about">
			<div className={wrap}>
				<div
					className="grid overflow-hidden rounded-2xl border md:grid-cols-[1.1fr_1fr]"
					data-reveal
				>
					<div className="h-75 overflow-hidden md:h-full md:min-h-105">
						<img
							alt="The watchtower museum above Paro with snow mountains behind"
							className="size-full object-cover object-[70%_50%]"
							data-parallax="5"
							height={890}
							loading="lazy"
							src="/img/museum.jpg"
							width={1252}
						/>
					</div>
					<div className="grid content-center gap-4.5 p-[clamp(24px,4.5vw,60px)]">
						<h2 className={cn(h2, "text-[clamp(28px,3.4vw,40px)]")}>
							Run by a brother and sister in Thimphu
						</h2>
						<p className={lead}>
							We’ve run tours and treks since 2009, and we plan each trip around
							the people taking it. Our motto is “actively seeking out
							opportunities to serve the world”.
						</p>
						<dl className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1 border-t pt-5">
							<dt className="text-6xl leading-none font-semibold tracking-[-0.06em]">
								25%
							</dt>
							<dd className="text-muted-foreground text-[15px]">
								of our net profit goes to Antifragile Temple, our non-profit
								space in Thimphu that helps young people understand mind, body
								and environment.
							</dd>
						</dl>
						<div>
							<SiteLink
								className={buttonVariants({ variant: "outline", size: "lg" })}
								href="/home/bhutan-jewel-travel-company-philosophy"
							>
								Read our philosophy
							</SiteLink>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export function Faq() {
	return (
		<section className={cn(section, "pt-0")} id="faq">
			<div
				className={cn(
					wrap,
					"grid gap-[clamp(24px,5vw,72px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
				)}
			>
				<div className={cn(head, "mb-0 content-start")} data-reveal-group>
					<h2 className={h2}>Before you book</h2>
					<p className={lead}>
						Something else on your mind?{" "}
						<a className="underline" href={WHATSAPP}>
							Message us
						</a>
						.
					</p>
				</div>
				<Accordion data-reveal-group defaultValue={[faqs[0][0]]}>
					{faqs.map(([q, a]) => (
						<AccordionItem key={q} value={q}>
							<AccordionTrigger className="text-[17px] tracking-[-0.01em]">
								{q}
							</AccordionTrigger>
							<AccordionContent className="text-muted-foreground max-w-[66ch] text-[15px]">
								{a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}
