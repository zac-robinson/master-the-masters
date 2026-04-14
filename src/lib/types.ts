export type OddsTier = 'sub10' | 'tier10' | 'tier20' | 'tier40' | 'tier80';

export const TIER_LABELS: Record<OddsTier, string> = {
	sub10: '<10/1',
	tier10: '10–20/1',
	tier20: '20–40/1',
	tier40: '40–80/1',
	tier80: '80/1+'
};

export const TIER_COSTS: Record<OddsTier, number> = {
	sub10: 50,
	tier10: 40,
	tier20: 20,
	tier40: 10,
	tier80: 5
};

export interface Golfer {
	id: string;
	name: string;
	odds: string; // "13/2"
	oddsNumerator: number;
	oddsDenominator: number;
	decimalOdds: number;
	tier: OddsTier;
	cost: number;
	isLongshotEligible: boolean; // 50/1+
	hasOddsBonus: boolean; // 40/1+
}

export type TournamentPhase = 'setup' | 'longshot' | 'in_progress' | 'complete';

export const PHASE_ORDER: TournamentPhase[] = ['setup', 'longshot', 'in_progress', 'complete'];

export const PHASE_LABELS: Record<TournamentPhase, string> = {
	setup: 'Taking Entries',
	longshot: 'Longshot Assigned',
	in_progress: 'In Progress',
	complete: 'Complete'
};

export type FinishCategory = 'winner' | 'top5' | 'top10' | 'made_cut' | 'missed_cut';

export interface GolferResult {
	golferId: string;
	finishPosition: number | null;
	finishCategory: FinishCategory;
	madeCut: boolean;
}

export interface PropBetAnswers {
	q1: boolean | null;
	q2: boolean | null;
	q3: boolean | null;
	q4: boolean | null;
	q5: boolean | null;
}

export interface PropBetOutcomes {
	q1: boolean | null;
	q2: boolean | null;
	q3: boolean | null;
	q4: boolean | null;
	q5: boolean | null;
}

export const PROP_BET_QUESTIONS: Array<{ key: keyof PropBetAnswers; label: string }> = [
	{ key: 'q1', label: 'Will the winner be under 15/1 odds?' },
	{ key: 'q2', label: 'Will there be a playoff?' },
	{ key: 'q3', label: 'Will the winning score be -10 or better?' },
	{ key: 'q4', label: 'Will a first-time Masters player finish Top 10?' },
	{ key: 'q5', label: 'Will the cut line be over par?' }
];

export interface Participant {
	id: string;
	name: string;
	oddsDraftPicks: string[]; // 5 golfer IDs
	longshotAssignments: string[]; // 2 golfer IDs
	propBetAnswers: PropBetAnswers;
}

export interface TournamentState {
	phase: TournamentPhase;
	year: number;
	golferResults: Record<string, GolferResult>;
	propBetOutcomes: PropBetOutcomes;
	longshotBonusWinnerId: string | null;
}

export interface AppData {
	participants: Participant[];
	tournament: TournamentState;
}

// Computed score types (never persisted)

export interface GolferDraftScore {
	golferId: string;
	basePoints: number;
	bonusMultiplier: number;
	totalPoints: number;
}

export interface OddsDraftScore {
	participantId: string;
	rawPoints: number;       // sum of golfer points (with odds bonus)
	budgetSpent: number;
	budgetRemaining: number;
	budgetMultiplier: number; // 1 + budgetRemaining / 100
	adjustedPoints: number;  // rawPoints * budgetMultiplier
	breakdown: GolferDraftScore[];
}

export interface GolferLongshotScore {
	golferId: string;
	basePoints: number;
	longshotBonus: number;
	totalPoints: number;
}

export interface LongshotScore {
	participantId: string;
	rawPoints: number;
	breakdown: GolferLongshotScore[];
}

export interface PropBetScore {
	participantId: string;
	rawPoints: number;
	correctAnswers: number;
}

export interface OverallScore {
	participantId: string;
	oddsDraftWeighted: number;
	longshotWeighted: number;
	propBetWeighted: number;
	total: number;
	rank: number;
}

export interface ParticipantScores {
	participant: Participant;
	oddsDraft: OddsDraftScore;
	longshot: LongshotScore;
	propBet: PropBetScore;
	overall: OverallScore;
}

export function deriveFinishCategory(position: number): FinishCategory {
	if (position === 1) return 'winner';
	if (position <= 5) return 'top5';
	if (position <= 10) return 'top10';
	return 'made_cut';
}
