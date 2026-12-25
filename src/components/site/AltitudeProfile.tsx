import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Tour } from "#/data/bjt";
import { cn } from "#/lib/utils";

/** White label with a dark halo, for text that sits on the photo. */
const onPhoto =
	"fill-white stroke-4 stroke-black/55 [paint-order:stroke] [stroke-linejoin:round]";

interface Props {
	/** Changes when a new tour is picked, so the route line draws itself again. */
	animKey: number;
	day: number;
	tour: Tour;
}

interface Pt {
	a: number;
	day: number;
	name: string;
	sleep: boolean;
	x: number;
	y: number;
}

const LO = 300;
const HI = 4250;
const TOP = 34;

function layout(tour: Tour, day: number, W: number, H: number) {
	const n = tour.days.length;
	const y = (a: number) => TOP + (H - TOP) * (1 - (a - LO) / (HI - LO));
	const pts: Pt[] = [];
	tour.days.forEach((d, i) => {
		const c = d[2].length;
		d[2].forEach((p, k) => {
			pts.push({
				name: p[0],
				a: p[1],
				day: i,
				sleep: k === c - 1 && i < n - 1,
				x: (W * (i + (c === 1 ? 0.5 : 0.2 + (0.62 * k) / (c - 1)))) / n,
				y: y(p[1]),
			});
		});
	});

	let line = `M0 ${pts[0].y}L${pts[0].x} ${pts[0].y}`;
	for (let i = 1; i < pts.length; i += 1) {
		const a = pts[i - 1];
		const b = pts[i];
		const m = (a.x + b.x) / 2;
		line += `C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
	}
	line += `L${W} ${pts.at(-1)?.y}`;

	// Place labels: the chosen day first, then peaks, then valleys, skipping any that collide.
	const put: { name: string; w: number; x: number; yy: number }[] = [];
	const labels: {
		a: number;
		dn: boolean;
		key: string;
		name: string;
		x: number;
		yy: number;
	}[] = [];
	const ranked = pts
		.map((p, i) => ({
			...p,
			i,
			peak: (pts[i - 1]?.a ?? 0) < p.a && (pts[i + 1]?.a ?? 0) < p.a,
			low: (pts[i - 1]?.a ?? 9e3) > p.a && (pts[i + 1]?.a ?? 9e3) > p.a,
			rep: pts[i - 1]?.name === p.name,
		}))
		.sort(
			(a, b) =>
				Number(b.day === day) - Number(a.day === day) ||
				Number(b.peak) - Number(a.peak) ||
				Number(b.low) - Number(a.low) ||
				a.i - b.i
		);
	for (const p of ranked) {
		if (p.rep && p.day !== day) {
			continue;
		}
		if (
			p.rep &&
			put.some((q) => q.name === p.name && Math.abs(q.x - p.x) < 160)
		) {
			continue;
		}
		const w = Math.max(p.name.length * 7.4, 58);
		const x = Math.min(Math.max(p.x, w / 2 + 2), W - w / 2 - 2);
		const dn = p.low || (p.sleep && !p.peak && p.a < 2900);
		const yy = dn ? p.y + 26 : p.y - 30;
		if (
			put.some(
				(q) => Math.abs(q.x - x) < (q.w + w) / 2 + 8 && Math.abs(q.yy - yy) < 38
			)
		) {
			continue;
		}
		// keep labels above the line clear of neighbouring slopes
		if (
			!dn &&
			pts.some(
				(q) => q !== pts[p.i] && Math.abs(q.x - x) < w / 2 && q.y < yy + 16
			)
		) {
			continue;
		}
		put.push({ name: p.name, x, yy, w });
		labels.push({ key: `${p.i}`, name: p.name, a: p.a, x, yy, dn });
	}
	return { pts, line, labels };
}

export default function AltitudeProfile({ tour, day, animKey }: Props) {
	const ref = useRef<SVGSVGElement>(null);
	const [size, setSize] = useState({ W: 0, H: 0 });

	useLayoutEffect(() => {
		const svg = ref.current;
		if (!svg) {
			return;
		}
		const ro = new ResizeObserver(() =>
			setSize({ W: svg.clientWidth, H: svg.clientHeight })
		);
		ro.observe(svg);
		return () => ro.disconnect();
	}, []);

	const { W, H } = size;
	const drawn = useMemo(
		() => (W ? layout(tour, day, W, H) : null),
		[tour, day, W, H]
	);
	const cw = W / tour.days.length;
	const label = drawn
		? `Altitude along ${tour.name}: ${drawn.pts.map((p) => `${p.name} ${p.a} metres`).join(", ")}`
		: `Altitude along ${tour.name}`;

	return (
		<svg
			aria-label={label}
			className="mt-3 block h-82.5 w-full overflow-visible max-[600px]:h-65"
			ref={ref}
			role="img"
			viewBox={W ? `0 0 ${W} ${H}` : undefined}
		>
			{drawn && (
				<>
					<defs>
						<clipPath id="prof-clip">
							<path d={`${drawn.line}L${W} ${H}L0 ${H}Z`} />
						</clipPath>
					</defs>
					<rect
						className="fill-marigold/30"
						height={H}
						rx="8"
						width={cw}
						x={cw * day}
						y="0"
					/>
					<g clipPath="url(#prof-clip)">
						<image
							height={H - TOP}
							href={`/img/${tour.img}.jpg`}
							preserveAspectRatio="xMidYMid slice"
							width={W}
							x="0"
							y={TOP}
						/>
						<rect
							className="fill-marigold/30"
							height={H}
							width={cw}
							x={cw * day}
							y="0"
						/>
					</g>
					<path
						className={cn(
							"stroke-marigold fill-none stroke-4 [stroke-dasharray:1] [stroke-linecap:round]",
							animKey > 0 && "motion-safe:animate-draw"
						)}
						d={drawn.line}
						key={animKey}
						pathLength={1}
					/>
					{drawn.pts.map((p) => (
						<circle
							className={
								p.sleep
									? "fill-white stroke-neutral-950"
									: "stroke-marigold fill-neutral-950"
							}
							cx={p.x}
							cy={p.y}
							key={`${p.day}-${p.name}-${p.x}`}
							r={p.sleep ? 6 : 4}
							strokeWidth="2.5"
						/>
					))}
					{drawn.labels.map((l) => (
						<g className="text-[13px] font-medium" key={l.key}>
							<text
								className={l.dn ? onPhoto : "fill-foreground"}
								textAnchor="middle"
								x={l.x}
								y={l.yy}
							>
								{l.name}
							</text>
							<text
								className={l.dn ? onPhoto : "fill-muted-foreground font-normal"}
								textAnchor="middle"
								x={l.x}
								y={l.yy + 16}
							>
								{l.a.toLocaleString("en")} m
							</text>
						</g>
					))}
				</>
			)}
		</svg>
	);
}
