import type { LayoutServerLoad } from './$types';
import { readAppData } from '$lib/server/storage';

export const load: LayoutServerLoad = async () => {
	const data = await readAppData();
	return { phase: data.tournament.phase };
};
