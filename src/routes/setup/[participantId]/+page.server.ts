import type { PageServerLoad, Actions } from './$types';
import { fail, redirect, error } from '@sveltejs/kit';
import { readAppData, writeAppData } from '$lib/server/storage';
import { GOLFERS, GOLFER_MAP } from '$lib/data/golfers';
import type { PropBetAnswers } from '$lib/types';

export const load: PageServerLoad = async ({ params }) => {
	const data = await readAppData();
	const participant = data.participants.find((p) => p.id === params.participantId);
	if (!participant) error(404, 'Participant not found');
	return { participant, golfers: GOLFERS };
};

export const actions: Actions = {
	save: async ({ request, params }) => {
		const formData = await request.formData();
		const picks = formData.getAll('picks') as string[];

		if (picks.length !== 5) return fail(400, { error: 'Select exactly 5 golfers' });
		if (new Set(picks).size !== 5) return fail(400, { error: 'Cannot pick the same golfer twice' });

		for (const id of picks) {
			if (!GOLFER_MAP.has(id)) return fail(400, { error: `Unknown golfer: ${id}` });
		}

		const budget = picks.reduce((sum, id) => sum + (GOLFER_MAP.get(id)?.cost ?? 0), 0);
		if (budget > 100) return fail(400, { error: `Over budget: ${budget}/100 pts used` });

		const keys = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;
		const propBetAnswers: PropBetAnswers = { q1: null, q2: null, q3: null, q4: null, q5: null };
		for (const key of keys) {
			const val = formData.get(`prop_${key}`);
			if (val === 'true') propBetAnswers[key] = true;
			else if (val === 'false') propBetAnswers[key] = false;
		}

		const data = await readAppData();
		const participant = data.participants.find((p) => p.id === params.participantId);
		if (!participant) return fail(404, { error: 'Participant not found' });

		participant.oddsDraftPicks = picks;
		participant.propBetAnswers = propBetAnswers;
		await writeAppData(data);
		redirect(303, '/setup');
	}
};
