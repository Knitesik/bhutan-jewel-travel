import { useState } from "react";
import { Button, buttonVariants } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import type { PlanState } from "#/data/bjt";
import { EMAIL, findTour, months, tourLabel, WHATSAPP } from "#/data/bjt";
import { cn } from "#/lib/utils";
import type { PlanProps } from "./fields";
import { MonthSelect, PeopleInput, TourSelect } from "./fields";
import { field, h2, section, wrap } from "./styles";

function message(plan: PlanState) {
	const lines = [
		"Hello Bhutan Jewel Travel, I’d like a price for a tour.",
		"",
		plan.name && `Name: ${plan.name}`,
		plan.country && `Country: ${plan.country}`,
		`Tour: ${tourLabel(findTour(plan.tour))}`,
		`Month: ${months[plan.month]}`,
		`People: ${plan.people}`,
		plan.note && `Notes: ${plan.note}`,
	];
	return lines.filter((x, i) => x !== "" || i === 1).join("\n");
}

const contacts = [
	[
		"WhatsApp",
		<a href={WHATSAPP} key="wa">
			+975 17116808
		</a>,
	],
	[
		"Office",
		<a href="tel:+9752333092" key="tel">
			+975 2 333092
		</a>,
	],
	[
		"Email",
		<a href={`mailto:${EMAIL}`} key="mail">
			{EMAIL}
		</a>,
	],
	["Visit", "Gaa Phel Shopping Center, Chorten Lam, Thimphu"],
] as const;

export default function Enquire(props: PlanProps) {
	const { plan, update } = props;
	const [status, setStatus] = useState(
		"Opens a message with these details filled in. You press send."
	);
	const msg = encodeURIComponent(message(plan));
	const subject = encodeURIComponent(
		`Tour enquiry: ${findTour(plan.tour).name}`
	);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(message(plan));
			setStatus("Message copied. Paste it into any chat or email.");
		} catch {
			setStatus("Copying is blocked here. Use WhatsApp or email instead.");
		}
	};

	return (
		<section
			className={cn(section, "bg-brand text-brand-foreground")}
			id="enquire"
		>
			<div
				className={cn(
					wrap,
					"grid items-start gap-[clamp(32px,6vw,88px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]"
				)}
			>
				<div data-reveal-group>
					<h2 className={h2}>Tell us when you’re coming</h2>
					<p className="mt-4 max-w-[58ch] text-[17px] text-white/82">
						Fill in what you know. We’ll reply within 24 hours with a price and
						a route.
					</p>
					<dl className="mt-8 border-t border-white/22" data-reveal-group>
						{contacts.map(([term, value]) => (
							<div
								className="grid grid-cols-[96px_1fr] border-b border-white/22 py-3.5"
								key={term}
							>
								<dt className="text-white/70">{term}</dt>
								<dd className="wrap-anywhere">{value}</dd>
							</div>
						))}
					</dl>
				</div>
				<form
					autoComplete="on"
					className="bg-card text-card-foreground grid gap-4 rounded-2xl p-[clamp(18px,3vw,30px)] min-[460px]:grid-cols-2"
					data-reveal
					onSubmit={(e) => e.preventDefault()}
				>
					<div className={field}>
						<Label htmlFor="f-name">Your name</Label>
						<Input
							autoComplete="name"
							id="f-name"
							onChange={(e) => update({ name: e.target.value })}
							value={plan.name}
						/>
					</div>
					<div className={field}>
						<Label htmlFor="f-country">Country</Label>
						<Input
							autoComplete="country-name"
							id="f-country"
							onChange={(e) => update({ country: e.target.value })}
							value={plan.country}
						/>
					</div>
					<div className={cn(field, "col-span-full")}>
						<Label htmlFor="f-tour">Tour</Label>
						<TourSelect id="f-tour" {...props} />
					</div>
					<div className={field}>
						<Label htmlFor="f-month">Month</Label>
						<MonthSelect id="f-month" {...props} />
					</div>
					<div className={field}>
						<Label htmlFor="f-people">People</Label>
						<PeopleInput id="f-people" {...props} />
					</div>
					<div className={cn(field, "col-span-full")}>
						<Label htmlFor="f-note">Anything we should know?</Label>
						<Textarea
							id="f-note"
							onChange={(e) => update({ note: e.target.value })}
							placeholder="Hotel level, festivals, hiking, dietary needs"
							rows={3}
							value={plan.note}
						/>
					</div>
					<div className="col-span-full flex flex-wrap gap-2.5 *:flex-auto">
						<a
							className={buttonVariants({ size: "lg" })}
							href={`${WHATSAPP}?text=${msg}`}
						>
							Continue on WhatsApp
						</a>
						<a
							className={buttonVariants({ variant: "outline", size: "lg" })}
							href={`mailto:${EMAIL}?subject=${subject}&body=${msg}`}
						>
							Continue by email
						</a>
						<Button onClick={copy} size="lg" variant="outline">
							Copy message
						</Button>
					</div>
					<p
						aria-live="polite"
						className="text-muted-foreground col-span-full text-sm"
					>
						{status}
					</p>
				</form>
			</div>
		</section>
	);
}
