import type { Golfer, OddsTier } from '$lib/types';

function slugify(name: string): string {
	return name
		.toLowerCase()
		.replace(/ø/g, 'o')
		.replace(/å/g, 'a')
		.replace(/æ/g, 'ae')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

function makeGolfer(name: string, fractional: string): Golfer {
	const parts = fractional.split('/');
	const num = parseInt(parts[0], 10);
	const den = parseInt(parts[1], 10);
	const decimal = num / den + 1;

	let tier: OddsTier;
	if (decimal < 11) tier = 'sub10';
	else if (decimal < 21) tier = 'tier10';
	else if (decimal < 41) tier = 'tier20';
	else if (decimal < 81) tier = 'tier40';
	else tier = 'tier80';

	const costs: Record<OddsTier, number> = {
		sub10: 50,
		tier10: 40,
		tier20: 20,
		tier40: 10,
		tier80: 5
	};

	return {
		id: slugify(name),
		name,
		odds: fractional,
		oddsNumerator: num,
		oddsDenominator: den,
		decimalOdds: decimal,
		tier,
		cost: costs[tier],
		isLongshotEligible: decimal >= 51,
		hasOddsBonus: tier === 'tier40' || tier === 'tier80'
	};
}

export const GOLFERS: Golfer[] = [
	makeGolfer('Scottie Scheffler', '13/2'),
	makeGolfer('Jon Rahm', '11/1'),
	makeGolfer('Bryson DeChambeau', '12/1'),
	makeGolfer('Xander Schauffele', '12/1'),
	makeGolfer('Rory McIlroy', '14/1'),
	makeGolfer('Ludvig Åberg', '18/1'),
	makeGolfer('Matt Fitzpatrick', '20/1'),
	makeGolfer('Cameron Young', '22/1'),
	makeGolfer('Tommy Fleetwood', '25/1'),
	makeGolfer('Hideki Matsuyama', '28/1'),
	makeGolfer('Justin Rose', '30/1'),
	makeGolfer('Robert MacIntyre', '33/1'),
	makeGolfer('Min Woo Lee', '35/1'),
	makeGolfer('Collin Morikawa', '40/1'),
	makeGolfer('Patrick Reed', '45/1'),
	makeGolfer('Chris Gotterup', '50/1'),
	makeGolfer('Si Woo Kim', '50/1'),
	makeGolfer('Brooks Koepka', '50/1'),
	makeGolfer('Jordan Spieth', '55/1'),
	makeGolfer('Russell Henley', '55/1'),
	makeGolfer('Viktor Hovland', '60/1'),
	makeGolfer('Nicolai Højgaard', '70/1'),
	makeGolfer('Jake Knapp', '70/1'),
	makeGolfer('Patrick Cantlay', '80/1'),
	makeGolfer('Akshay Bhatia', '80/1'),
	makeGolfer('Maverick McNealy', '80/1'),
	makeGolfer('Shane Lowry', '80/1'),
	makeGolfer('J.J. Spaun', '80/1'),
	makeGolfer('Justin Thomas', '80/1'),
	makeGolfer('Adam Scott', '80/1'),
	makeGolfer('Jacob Bridgeman', '100/1'),
	makeGolfer('Jason Day', '100/1'),
	makeGolfer('Tyrrell Hatton', '100/1'),
	makeGolfer('Sepp Straka', '100/1'),
	makeGolfer('Cameron Smith', '125/1'),
	makeGolfer('Corey Conners', '125/1'),
	makeGolfer('Sam Burns', '125/1'),
	makeGolfer('Harris English', '125/1'),
	makeGolfer('Sungjae Im', '150/1'),
	makeGolfer('Gary Woodland', '150/1'),
	makeGolfer('Kurt Kitayama', '150/1'),
	makeGolfer('Marco Penge', '150/1'),
	makeGolfer('Daniel Berger', '175/1'),
	makeGolfer('Rasmus Højgaard', '200/1'),
	makeGolfer('Ben Griffin', '200/1'),
	makeGolfer('Sam Stevens', '250/1'),
	makeGolfer('Keegan Bradley', '250/1'),
	makeGolfer('Wyndham Clark', '250/1'),
	makeGolfer('Max Homa', '250/1'),
	makeGolfer('Harry Hall', '250/1'),
	makeGolfer('Aldrich Potgieter', '250/1'),
	makeGolfer('Alex Noren', '250/1'),
	makeGolfer('Aaron Rai', '250/1'),
	makeGolfer('Ryan Gerard', '250/1'),
	makeGolfer('Brian Harman', '250/1'),
	makeGolfer('Ryan Fox', '325/1'),
	makeGolfer('Casey Jarvis', '325/1'),
	makeGolfer('Carlos Ortiz', '375/1'),
	makeGolfer('Nick Taylor', '375/1'),
	makeGolfer('Dustin Johnson', '375/1'),
	makeGolfer('Nicolas Echavarria', '375/1'),
	makeGolfer('Michael Kim', '475/1'),
	makeGolfer('Max Greyserman', '475/1'),
	makeGolfer('Matt McCarty', '475/1'),
	makeGolfer('Haotong Li', '475/1'),
	makeGolfer('Sergio Garcia', '475/1'),
	makeGolfer('Kristoffer Reitan', '475/1'),
	makeGolfer('Tom McKibbin', '475/1'),
	makeGolfer('Andrew Novak', '650/1'),
	makeGolfer('Bubba Watson', '650/1'),
	makeGolfer('Michael Brennan', '650/1'),
	makeGolfer('Sami Valimaki', '650/1'),
	makeGolfer('Charl Schwartzel', '650/1'),
	makeGolfer('Zach Johnson', '650/1'),
	makeGolfer('Rasmus Neergaard-Petersen', '650/1'),
	makeGolfer('John Keefer', '650/1'),
	makeGolfer('Davis Riley', '1250/1'),
	makeGolfer('Brian Campbell', '1500/1'),
	makeGolfer('Fifa Laopakdee', '2000/1'),
	makeGolfer('Ethan Fang', '2000/1'),
	makeGolfer('Jose Maria Olazabal', '2000/1'),
	makeGolfer('Brandon Holtz', '2000/1'),
	makeGolfer('Mateo Pulcini', '2000/1'),
	makeGolfer('Mason Howell', '2000/1'),
	makeGolfer('Jackson Herrington', '2000/1'),
	makeGolfer('Vijay Singh', '2000/1'),
	makeGolfer('Naoyuki Kataoka', '2000/1'),
	makeGolfer('Angel Cabrera', '2000/1'),
	makeGolfer('Danny Willett', '2000/1'),
	makeGolfer('Mike Weir', '2000/1'),
	makeGolfer('Fred Couples', '2000/1')
];

export const GOLFER_MAP = new Map<string, Golfer>(GOLFERS.map((g) => [g.id, g]));
