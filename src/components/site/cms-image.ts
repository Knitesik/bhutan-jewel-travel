import type { Img } from "#/lib/wp/api";

/** Local photos matched to words in a page's address, for pages with no picture of their own. */
const byWord: [RegExp, string][] = [
	[/haa/u, "haa"],
	[/paro/u, "paro"],
	[/thimphu|buddha/u, "buddha"],
	[/punakha/u, "punakha"],
	[/bumthang|jambay/u, "bumthang"],
	[/trongsa|royal-heritage/u, "trongsa"],
	[/laya|gasa|nomad|snowman|snow-man/u, "laya"],
	[/jomolhari|jumolhari|druk-path|hard-level/u, "jumolhari"],
	[/trek|hike|lake|dagala/u, "lake"],
	[/festival|tshechu|drup/u, "festival"],
	[/crane|phobjikha|gangtey/u, "cranes"],
	[/mongar|lhuentse|weav|women/u, "weaving"],
	[/trashigang|trashiyangtse|east/u, "butterfly"],
	[/yak|adventure|cycl|bik|raft|fish/u, "yaks"],
	[/museum|philosophy|about/u, "museum"],
	[/farm|buckwheat|kingdom/u, "buckwheat"],
	[/dharma|monaster|temple|wellness|medic/u, "dochula"],
];
const scenic = ["taktsang", "dochula", "paro", "phobjikha", "punakha", "lake"];

export function fallbackImage(path: string): Img {
	const hit = byWord.find(([re]) => re.test(path))?.[1];
	const hash = [...path].reduce((n, c) => n + c.charCodeAt(0), 0);
	const name = hit ?? scenic[hash % scenic.length];
	return { src: `/img/${name}.jpg`, alt: "", width: 1338, height: 890 };
}

export const imageFor = (img: Img | null, path: string) =>
	img ?? fallbackImage(path);
