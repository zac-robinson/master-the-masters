import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { readAppData, writeAppData } from '$lib/server/storage';
import { GOLFERS } from '$lib/data/golfers';

function shuffleArray<T>(arr: T[]): T[] {
	const result = [...arr];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

export const load: PageServerLoad = async () => {
	const data = await readAppData();
	const longshotPool = GOLFERS.filter((g) => g.isLongshotEligible);

	return {
		participants: data.participants,
		longshotPool,
		phase: data.tournament.phase
	};
};

export const actions: Actions = {
	assignLongshots: async () => {
		const data = await readAppData();

		const pool = shuffleArray(GOLFERS.filter((g) => g.isLongshotEligible).map((g) => g.id));

		let idx = 0;
		for (const participant of data.participants) {
			participant.longshotAssignments = [pool[idx % pool.length], pool[(idx + 1) % pool.length]];
			idx += 2;
		}

		await writeAppData(data);
		return { success: true };
	},

	lockLongshots: async () => {
		const data = await readAppData();

		const allAssigned = data.participants.every((p) => p.longshotAssignments.length === 2);
		if (!allAssigned) {
			return fail(400, { error: 'Run the random assignment first' });
		}

		data.tournament.phase = 'in_progress';
		await writeAppData(data);
		redirect(303, '/results');
	}
};
