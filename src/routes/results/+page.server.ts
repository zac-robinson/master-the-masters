import type { PageServerLoad, Actions } from './$types';
import { redirect } from '@sveltejs/kit';
import { readAppData, writeAppData } from '$lib/server/storage';
import { GOLFERS, GOLFER_MAP } from '$lib/data/golfers';
import { deriveFinishCategory } from '$lib/types';
import { determineLongshotBonusWinner } from '$lib/server/scores';

export const load: PageServerLoad = async () => {
	const data = await readAppData();
	return {
		golfers: GOLFERS,
		golferResults: data.tournament.golferResults,
		propBetOutcomes: data.tournament.propBetOutcomes,
		phase: data.tournament.phase
	};
};

export const actions: Actions = {
	saveResults: async ({ request }) => {
		const formData = await request.formData();
		const data = await readAppData();

		// Process golfer results
		for (const golfer of GOLFERS) {
			const val = formData.get(`result_${golfer.id}`) as string | null;

			if (!val || val === 'tbd') {
				delete data.tournament.golferResults[golfer.id];
				continue;
			}

			if (val === 'mc_tbd') {
				data.tournament.golferResults[golfer.id] = {
					golferId: golfer.id,
					finishPosition: null,
					finishCategory: 'made_cut',
					madeCut: true
				};
			} else if (val === 'mc') {
				data.tournament.golferResults[golfer.id] = {
					golferId: golfer.id,
					finishPosition: null,
					finishCategory: 'missed_cut',
					madeCut: false
				};
			} else {
				const pos = parseInt(val, 10);
				if (!isNaN(pos) && pos >= 1) {
					data.tournament.golferResults[golfer.id] = {
						golferId: golfer.id,
						finishPosition: pos,
						finishCategory: deriveFinishCategory(pos),
						madeCut: true
					};
				}
			}
		}

		// Process prop bet outcomes
		const keys = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;
		for (const key of keys) {
			const val = formData.get(`outcome_${key}`);
			if (val === 'true') data.tournament.propBetOutcomes[key] = true;
			else if (val === 'false') data.tournament.propBetOutcomes[key] = false;
			else data.tournament.propBetOutcomes[key] = null;
		}

		// Recompute longshot bonus winner
		data.tournament.longshotBonusWinnerId = determineLongshotBonusWinner(
			data.tournament.golferResults,
			GOLFER_MAP
		);

		await writeAppData(data);
		return { success: true };
	},

	completeTournament: async () => {
		const data = await readAppData();
		data.tournament.phase = 'complete';
		data.tournament.longshotBonusWinnerId = determineLongshotBonusWinner(
			data.tournament.golferResults,
			GOLFER_MAP
		);
		await writeAppData(data);
		redirect(303, '/leaderboard');
	}
};
