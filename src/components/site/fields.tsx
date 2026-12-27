import { useCallback, useState } from "react";
import { Input } from "#/components/ui/input";
import {
	NativeSelect,
	NativeSelectOption,
} from "#/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import type { PlanState } from "#/data/bjt";
import { findTour, initialPlan, months, tourLabel, tours } from "#/data/bjt";
import { cn } from "#/lib/utils";

export interface PlanProps {
	pickTour: (id: string) => void;
	plan: PlanState;
	update: (patch: Partial<PlanState>) => void;
}

/** Trip details shared by the forms on a page, starting from `tourId` if given. */
export function usePlan(tourId?: string): PlanProps {
	const [plan, setPlan] = useState<PlanState>(() => {
		if (!tourId) {
			return initialPlan;
		}
		const t = findTour(tourId);
		return { ...initialPlan, tour: t.id, day: t.sel, nights: t.n };
	});
	const update = useCallback(
		(patch: Partial<PlanState>) => setPlan((s) => ({ ...s, ...patch })),
		[]
	);
	const pickTour = useCallback((id: string) => {
		const t = findTour(id);
		setPlan((s) => ({ ...s, tour: t.id, day: t.sel, nights: t.n }));
	}, []);
	return { plan, update, pickTour };
}

export function TourSelect({ id, plan, pickTour }: PlanProps & { id: string }) {
	return (
		<NativeSelect
			className="w-full"
			id={id}
			onChange={(e) => pickTour(e.target.value)}
			value={plan.tour}
		>
			{tours.map((t) => (
				<NativeSelectOption key={t.id} value={t.id}>
					{tourLabel(t)}
				</NativeSelectOption>
			))}
		</NativeSelect>
	);
}

export function MonthSelect({ id, plan, update }: PlanProps & { id: string }) {
	return (
		<NativeSelect
			className="w-full"
			id={id}
			onChange={(e) => update({ month: Number(e.target.value) })}
			value={plan.month}
		>
			{months.map((m, i) => (
				<NativeSelectOption key={m} value={i}>
					{m}
				</NativeSelectOption>
			))}
		</NativeSelect>
	);
}

/** Keeps its own text while focused, so the field can be cleared and retyped. */
export function PeopleInput({ id, plan, update }: PlanProps & { id: string }) {
	const [draft, setDraft] = useState<string | null>(null);
	return (
		<Input
			id={id}
			inputMode="numeric"
			max={40}
			min={1}
			onBlur={() => setDraft(null)}
			onChange={(e) => {
				setDraft(e.target.value);
				const v = Math.min(
					40,
					Math.max(1, Number.parseInt(e.target.value, 10) || 1)
				);
				update({ people: v, adults: Math.min(30, v) });
			}}
			type="number"
			value={draft ?? plan.people}
		/>
	);
}

/** A one-of-many switch: the chosen option sits raised on a muted track. */
export function Segmented<T extends string>({
	label,
	options,
	value,
	onChange,
	className,
}: {
	className?: string;
	label: string;
	onChange: (v: T) => void;
	options: [T, string][];
	value: T;
}) {
	return (
		<ToggleGroup
			aria-label={label}
			className={cn("bg-muted w-full rounded-3xl p-1", className)}
			onValueChange={(v) => {
				// Ignore clicks that would leave nothing chosen.
				if (v.length) {
					onChange(v[0] as T);
				}
			}}
			spacing={1}
			value={[value]}
		>
			{options.map(([v, text]) => (
				<ToggleGroupItem
					className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground flex-1 aria-pressed:shadow-sm"
					key={text}
					value={v}
				>
					{text}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
