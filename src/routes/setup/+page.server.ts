import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { readAppData, writeAppData } from '$lib/server/storage';
import { GOLFER_MAP } from '$lib/data/golfers';

export const load: PageServerLoad = async () => {
	const data = await readAppData();
	return {
		participants: data.participants,
		phase: data.tournament.phase
	};
};

export const actions: Actions = {
	removeParticipant: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;

		const data = await readAppData();

		if (['in_progress', 'complete'].includes(data.tournament.phase)) {
			return fail(400, { error: 'Cannot remove participants once the tournament has started' });
		}

		data.participants = data.participants.filter((p) => p.id !== id);
		await writeAppData(data);
		return { success: true };
	},

	proceedToLongshot: async () => {
		const data = await readAppData();

		if (data.participants.length === 0) {
			return fail(400, { error: 'Add at least one participant first' });
		}

		const incomplete = data.participants.filter((p) => p.oddsDraftPicks.length !== 5);
		if (incomplete.length > 0) {
			return fail(400, {
				error: `${incomplete.map((p) => p.name).join(', ')} still need picks`
			});
		}

		// Validate all budgets
		for (const p of data.participants) {
			const budget = p.oddsDraftPicks.reduce((sum, id) => sum + (GOLFER_MAP.get(id)?.cost ?? 0), 0);
			if (budget > 100) {
				return fail(400, { error: `${p.name} is over the 100-point budget` });
			}
		}

		data.tournament.phase = 'longshot';
		await writeAppData(data);
		redirect(303, '/longshot');
	}
};
