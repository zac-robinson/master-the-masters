import { readFile, writeFile, mkdir } from 'fs/promises';
import { resolve, dirname } from 'path';
import type { AppData } from '$lib/types';

const DATA_PATH = resolve(process.cwd(), 'data/app-data.json');

function defaultAppData(): AppData {
	return {
		participants: [],
		tournament: {
			phase: 'setup',
			year: 2026,
			golferResults: {},
			propBetOutcomes: { q1: null, q2: null, q3: null, q4: null, q5: null },
			longshotBonusWinnerId: null
		}
	};
}

export async function readAppData(): Promise<AppData> {
	try {
		const raw = await readFile(DATA_PATH, 'utf-8');
		return JSON.parse(raw) as AppData;
	} catch {
		return defaultAppData();
	}
}

export async function writeAppData(data: AppData): Promise<void> {
	await mkdir(dirname(DATA_PATH), { recursive: true });
	await writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
