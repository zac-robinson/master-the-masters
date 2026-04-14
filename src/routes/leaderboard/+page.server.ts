import type { PageServerLoad } from './$types';
import { readAppData } from '$lib/server/storage';
import { calculateAllScores } from '$lib/server/scores';
import { GOLFERS, GOLFER_MAP } from '$lib/data/golfers';

export const load: PageServerLoad = async () => {
	const data = await readAppData();
	const scores = calculateAllScores(data, GOLFER_MAP);

	return {
		scores,
		golferMap: Object.fromEntries(GOLFERS.map((g) => [g.id, g])),
		propBetOutcomes: data.tournament.propBetOutcomes,
		longshotBonusWinnerId: data.tournament.longshotBonusWinnerId,
		phase: data.tournament.phase
	};
};
