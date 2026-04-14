import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { readAppData, writeAppData } from '$lib/server/storage';
import { GOLFERS, GOLFER_MAP } from '$lib/data/golfers';
import type { PropBetAnswers } from '$lib/types';

export const load: PageServerLoad = async () => {
	return { golfers: GOLFERS };
};

export const actions: Actions = {
	save: async ({ request }) => {
		const formData = await request.formData();
		const name = (formData.get('name') as string)?.trim();

		if (!name) return fail(400, { error: 'Name is required' });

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

		if (['in_progress', 'complete'].includes(data.tournament.phase)) {
			return fail(400, { error: 'Tournament has already started' });
		}

		const baseId = name
			.toLowerCase()
			.replace(/[^a-z0-9\s]/g, '')
			.trim()
			.replace(/\s+/g, '-');

		if (baseId === 'new') return fail(400, { error: 'Invalid name' });

		const id = data.participants.some((p) => p.id === baseId) ? `${baseId}-${Date.now()}` : baseId;

		data.participants.push({ id, name, oddsDraftPicks: picks, longshotAssignments: [], propBetAnswers });
		await writeAppData(data);
		redirect(303, '/setup');
	}
};
