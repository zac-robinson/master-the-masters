import type { PageServerLoad } from './$types';
import { readAppData } from '$lib/server/storage';
import { GOLFERS } from '$lib/data/golfers';

export const load: PageServerLoad = async () => {
	const data = await readAppData();
	const { participants, tournament } = data;

	const picksComplete = participants.filter((p) => p.oddsDraftPicks.length === 5).length;
	const longshotAssigned = participants.filter((p) => p.longshotAssignments.length === 2).length;
	const resultsEntered = Object.keys(tournament.golferResults).length;

	return {
		phase: tournament.phase,
		participantCount: participants.length,
		picksComplete,
		longshotAssigned,
		resultsEntered,
		totalGolfers: GOLFERS.length
	};
};
