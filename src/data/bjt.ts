export const SITE = "https://bhutanjeweltravel.bt";
export const IT = `${SITE}/bhutan-tour-itineraries/`;
export const PL = `${SITE}/places-to-visit-in-bhutan/`;
export const TP = `${SITE}/tour-packages/`;
export const WHATSAPP = "https://wa.me/97517116808";
export const EMAIL = "bookings@bhutanjeweltravel.bt";

/** A named point along a route and its altitude in metres. */
export type Point = readonly [name: string, altitude: number];
/** Title, text, points along the way (the last one is where you sleep). */
export type Day = readonly [title: string, text: string, points: Point[]];

export interface Tour {
	days: Day[];
	id: string;
	img: string;
	n: number;
	name: string;
	sel: number;
	sub: string;
	url: string;
}

const P: Point = ["Paro", 2240];
const T: Point = ["Thimphu", 2330];
const U: Point = ["Punakha", 1300];
const G: Point = ["Phobjikha", 2900];
const B: Point = ["Bumthang", 2600];
const R: Point = ["Trongsa", 2200];
const H: Point = ["Haa", 2670];
const N: Point = ["Tiger’s Nest", 3120];
const D: Point = ["Dochula", 3150];
const L: Point = ["Pele La", 3340];
const Y: Point = ["Yotong La", 3425];
const C: Point = ["Chele La", 3988];

export const tours: Tour[] = [
	{
		id: "west",
		n: 4,
		name: "Paro and Thimphu",
		sub: "The essentials without long drives. Good if you only have a few days.",
		img: "taktsang",
		url: "bhutan-4-nights-and-5-days/",
		sel: 1,
		days: [
			[
				"Land in Paro",
				"Your guide and driver meet you at the airport. See nearby sites if there’s time.",
				[P],
			],
			[
				"Hike to Tiger’s Nest",
				"Four to five hours up and back, then Kyichu Lhakhang if you’re not too tired.",
				[N, P],
			],
			[
				"Paro to Thimphu",
				"The National Museum, Rinpung Dzong and its old bridge, then an evening drive.",
				[T],
			],
			[
				"Thimphu",
				"Tashichho Dzong, the textile museum, the takin reserve and the great Buddha.",
				[T],
			],
			["Fly home", "Depart from Paro.", [P]],
		],
	},
	{
		id: "punakha",
		n: 4,
		name: "Thimphu, Punakha and Paro",
		sub: "More ground in the same time. Expect a full schedule and longer drives.",
		img: "punakha",
		url: "bhutan-tour-4-nights-with-punakha/",
		sel: 1,
		days: [
			[
				"Land in Paro, on to Thimphu",
				"Drive to the capital and take an evening walk with your guide.",
				[P, T],
			],
			[
				"Over Dochula to Punakha",
				"77 km, about three hours. Stop among the pass’s 108 stupas, then visit the dzong of 1637.",
				[D, U],
			],
			[
				"Back to Thimphu",
				"Walk through rice fields to Chimi Lhakhang, the fertility temple.",
				[D, T],
			],
			[
				"Thimphu to Paro",
				"Choose between the Tiger’s Nest hike and an easier day of sightseeing.",
				[N, P],
			],
			["Fly home", "Depart from Paro.", [P]],
		],
	},
	{
		id: "haa",
		n: 5,
		name: "Paro, Haa and Thimphu",
		sub: "Crosses Chele La into a quiet valley that opened to visitors more recently.",
		img: "haa",
		url: "bhutan-5-nights-tour-with-haa-valley/",
		sel: 2,
		days: [
			[
				"Land in Paro",
				"Rinpung Dzong and the National Museum after lunch.",
				[P],
			],
			[
				"Hike to Tiger’s Nest",
				"Then Drugyel Dzong, with Mount Jomolhari behind it on a clear day.",
				[N, P],
			],
			[
				"Over Chele La to Haa",
				"Bhutan’s highest motorable pass, then the White and Black temples.",
				[C, H],
			],
			[
				"Haa to Thimphu",
				"The Memorial Chorten and the great Buddha above the city.",
				[T],
			],
			[
				"Thimphu",
				"The takin, Bhutan’s national animal, then Tashichho Dzong and the crafts bazaar.",
				[T],
			],
			["Fly home", "Depart from Paro.", [P]],
		],
	},
	{
		id: "happy",
		n: 8,
		name: "Bhutan Happiness Tour",
		sub: "Western Bhutan at an easy pace, with a night in the valley of the cranes.",
		img: "phobjikha",
		url: "bhutan-happiness-tour-of-8-nights-and-9-days/",
		sel: 3,
		days: [
			["Land in Paro", "A gentle first day to get used to the altitude.", [P]],
			[
				"Over Dochula to Punakha",
				"About four hours, with tea at the pass and a stop at the botanical garden.",
				[D, U],
			],
			[
				"Punakha and Wangdue",
				"Cross a suspension bridge to Khamsum Yuelley, then tour Punakha Dzong.",
				[U],
			],
			[
				"Up to Phobjikha",
				"Three to four hours. Black-necked cranes winter here from late November.",
				[G],
			],
			[
				"Phobjikha to Thimphu",
				"A morning nature walk, then about five hours by road.",
				[D, T],
			],
			[
				"Thimphu",
				"The great Buddha, takin reserve, crafts bazaar and maybe an archery match.",
				[T],
			],
			[
				"Thimphu to Paro",
				"The iron chain bridge at Tamchog, then Rinpung Dzong.",
				[P],
			],
			[
				"Hike to Tiger’s Nest",
				"Saved for last. It takes more than half a day.",
				[N, P],
			],
			["Fly home", "Depart from Paro.", [P]],
		],
	},
	{
		id: "cloud",
		n: 10,
		name: "Kingdom in the Cloud",
		sub: "West to the centre, with three nights in Bumthang, the spiritual heartland.",
		img: "buckwheat",
		url: "kingdom-in-the-cloud-tour-10-nights/",
		sel: 6,
		days: [
			[
				"Land in Paro",
				"Rinpung Dzong and the National Museum if there’s time.",
				[P],
			],
			[
				"Tiger’s Nest, then Thimphu",
				"Two hours up, an hour and a half down, then drive to the capital.",
				[N, T],
			],
			[
				"Thimphu",
				"National Library, painting school and Simtokha, the oldest dzong.",
				[T],
			],
			["Over Dochula to Punakha", "77 km, two to three hours.", [D, U]],
			[
				"Punakha to Gangtey",
				"The monastery and the wide Phobjikha valley.",
				[G],
			],
			["Gangtey to Trongsa", "Across Pele La into central Bhutan.", [L, R]],
			[
				"Trongsa to Bumthang",
				"Trongsa Dzong, ancestral home of the monarchy, then over another pass.",
				[Y, B],
			],
			[
				"Bumthang",
				"Jakar Dzong, the “castle of the white bird”, and Jambay Lhakhang.",
				[B],
			],
			[
				"Ura or Tang valley",
				"A day out from Bumthang, with Kurjey Lhakhang.",
				[B],
			],
			[
				"Bumthang to Thimphu",
				"212 km, with stops wherever you like.",
				[Y, L, D, T],
			],
			["Fly home", "Drive to Paro and depart.", [P]],
		],
	},
	{
		id: "grand",
		n: 11,
		name: "Grand tour to Bumthang",
		sub: "The full loop, with time in each valley and Phobjikha on the way back.",
		img: "trongsa",
		url: "bhutan-11-nights/",
		sel: 5,
		days: [
			["Land in Paro", "Settle in and see the town.", [P]],
			["Paro", "Drugyel Dzong, Kyichu Lhakhang and the National Museum.", [P]],
			["Hike to Tiger’s Nest", "Two hours up at an easy pace.", [N, P]],
			[
				"Paro to Thimphu",
				"One and a half to two hours, then the capital’s sights.",
				[T],
			],
			[
				"Over Dochula to Punakha",
				"77 km, two and a half to three hours.",
				[D, U],
			],
			[
				"Punakha to Trongsa",
				"142 km, five to six hours, past Chendebji chorten.",
				[L, R],
			],
			["Trongsa to Bumthang", "Tour the dzong, then drive east.", [Y, B]],
			[
				"Bumthang",
				"Jambay, Kurjey and Tamshing temples, and Jakar Dzong.",
				[B],
			],
			[
				"Bumthang to Phobjikha",
				"174 km to the cranes’ winter valley.",
				[Y, L, G],
			],
			["Phobjikha to Thimphu", "Stop at Chimi Lhakhang on the way.", [D, T]],
			["Thimphu", "Hike to Tango monastery, a leading Buddhist college.", [T]],
			["Fly home", "Drive to Paro and depart.", [P]],
		],
	},
];

export const tourLabel = (t: Tour) => `${t.n} nights: ${t.name}`;

/** Name, image, blurb, path under PL, image focus. */
export const places: [string, string, string, string, string][] = [
	[
		"Haa",
		"haa",
		"A quiet western valley over Chele La, with twin white and black temples.",
		"haa/",
		"50% 50%",
	],
	[
		"Paro",
		"paro",
		"Rice terraces, the airport, and the trail to Tiger’s Nest.",
		"paro/",
		"30% 50%",
	],
	[
		"Thimphu",
		"buddha",
		"The capital. No traffic lights, one very large Buddha.",
		"thimphu/",
		"72% 50%",
	],
	[
		"Laya and Gasa",
		"jumolhari",
		"High country of nomads, yaks and snow peaks, reached on foot.",
		"laya-and-gasa/",
		"45% 50%",
	],
	[
		"Punakha",
		"punakha",
		"The old winter capital, where two rivers meet below the dzong.",
		"punakha/",
		"55% 50%",
	],
	[
		"Phobjikha",
		"cranes",
		"A wide glacial valley where black-necked cranes spend winter.",
		"",
		"80% 100%",
	],
	[
		"Trongsa",
		"trongsa",
		"A long fortress on a ridge, the ancestral seat of the monarchy.",
		"trongsa/",
		"70% 50%",
	],
	[
		"Bumthang",
		"bumthang",
		"Four valleys of old temples, honey, cheese and yathra wool.",
		"bumthang/",
		"55% 50%",
	],
	[
		"Mongar and Lhuentse",
		"weaving",
		"The far east, known for the silk weavers of Khoma.",
		"mongar-and-lhuentse/",
		"62% 50%",
	],
	[
		"Trashigang and Trashiyangtse",
		"butterfly",
		"The furthest corner, and home to Bhutan’s national butterfly.",
		"trashigang-and-trashiyangtse/",
		"62% 50%",
	],
];

/** Title, image, alt, image focus, path under TP, blurb. */
export const ways: [string, string, string, string, string, string][] = [
	[
		"Festivals",
		"festival",
		"Masked dancer at a tshechu festival",
		"22% 40%",
		"festivals-of-bhutan/",
		"Tshechus fill the dzong courtyards with masked dances, and whole valleys turn up in their best clothes. Four nights is enough for Paro or Thimphu.",
	],
	[
		"Trekking",
		"lake",
		"Lake below snow peaks on the Jomolhari trek",
		"50% 50%",
		"trekking-in-bhutan/",
		"Easy, moderate and hard routes, with tents, hot meals and a trained trekking guide.",
	],
	[
		"Leisure and culture",
		"dochula",
		"Prayer flags above the stupas at Dochula pass",
		"50% 25%",
		"leisure-and-cultural-tours/",
		"Temples, markets, passes strung with prayer flags, and unhurried days between them.",
	],
	[
		"Women only",
		"laya",
		"Women in Layap hats at the highland festival",
		"50% 70%",
		"women-only-bhutan-tour/",
		"Travel in all-women company with a local woman as guide. Hot stone baths, hikes and a night camping.",
	],
	[
		"Adventure",
		"yaks",
		"Herders feeding yaks near Lingshi",
		"50% 75%",
		"adventure/",
		"Hiking, cycling, motorbiking and river rafting.",
	],
];

/** Title, blurb, path under TP. */
export const rows: [string, string, string][] = [
	[
		"Wellness and traditional medicine",
		"Hot stone baths, herbal treatment and rest",
		"traditional-medical-treatment/",
	],
	["Weddings", "A Bhutanese ceremony, planned with you", "wedding-in-bhutan/"],
	[
		"Flâneur tourism",
		"Wander slowly, with no fixed plan",
		"flaneur-tourism-in-bhutan",
	],
	["Long-term stays", "Weeks or months in one place", "long-term-stays/"],
	[
		"Travelling from India",
		"Permits, routes and fees for Indian nationals",
		"indian-nationals/",
	],
	[
		"International competitions",
		"Travel arrangements for sporting events",
		"international-competition/",
	],
];

export const months = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

export const monthText = [
	"Cold, clear and quiet. The cranes are in Phobjikha and Punakha stays mild.",
	"The last weeks of the cranes, and Punakha’s own festival usually falls around now.",
	"Spring begins. Days warm up and Paro’s tshechu falls in March or April.",
	"Rhododendrons colour the passes. One of the best months for walking and culture together.",
	"Warm and green, with trekking still good before the rains.",
	"Rain builds and the rice goes in. Few visitors, bright green valleys.",
	"The wettest stretch. Not a month for trekking, but good for unhurried valley stays.",
	"Still wet, with exotic mushrooms, ferns and orchids in the markets.",
	"Skies start to clear. Thimphu’s tshechu falls in September or October.",
	"Clear mountain views and golden rice. The most popular month, so book early.",
	"Dry and sharp, with the best long views. Cranes return at the end of the month.",
	"Crisp days, cold nights and cranes in Phobjikha.",
];

/** Rows of the calendar: label, class, then [start month, length] ranges. */
export const bars: [string, string, [number, number][]][] = [
	[
		"Best weather",
		"",
		[
			[2, 3],
			[8, 3],
		],
	],
	[
		"Good for trekking",
		"v",
		[
			[0, 6],
			[8, 4],
		],
	],
	[
		"Paro and Thimphu festivals",
		"g",
		[
			[2, 2],
			[8, 2],
		],
	],
	[
		"Cranes in Phobjikha",
		"v",
		[
			[0, 1.3],
			[10.7, 1.3],
		],
	],
];

export type Counter = "nights" | "adults" | "kids" | "tots";

/** Key, label, hint, min, max. */
export const steps: [Counter, string, string, number, number][] = [
	["nights", "Nights", "", 1, 30],
	["adults", "Adults", "12 and over", 1, 30],
	["kids", "Children", "6 to 11, half fee", 0, 20],
	["tots", "Young children", "Under 6, no nightly fee", 0, 20],
];

export interface PlanState {
	adults: number;
	country: string;
	day: number;
	kids: number;
	month: number;
	name: string;
	nights: number;
	note: string;
	people: number;
	tots: number;
	tour: string;
	who: "intl" | "ind";
}

export const initialPlan: PlanState = {
	tour: "happy",
	day: 3,
	month: 3,
	people: 2,
	who: "intl",
	nights: 8,
	adults: 2,
	kids: 0,
	tots: 0,
	name: "",
	country: "",
	note: "",
};

export const findTour = (id: string) =>
	tours.find((t) => t.id === id) ?? tours[0];
