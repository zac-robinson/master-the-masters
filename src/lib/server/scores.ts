import type {
	AppData,
	Golfer,
	OddsDraftScore,
	LongshotScore,
	PropBetScore,
	OverallScore,
	ParticipantScores,
	GolferDraftScore,
	GolferLongshotScore,
	PropBetAnswers,
	PropBetOutcomes
} from '$lib/types';

export function calculateOddsDraftScore(
	participantId: string,
	picks: string[],
	golferResults: AppData['tournament']['golferResults'],
	golferMap: Map<string, Golfer>
): OddsDraftScore {
	const breakdown: GolferDraftScore[] = picks.map((golferId) => {
		const golfer = golferMap.get(golferId);
		const result = golferResults[golferId];

		if (!golfer || !result) {
			return { golferId, basePoints: 0, bonusMultiplier: 1, totalPoints: 0 };
		}

		let basePoints = 0;
		switch (result.finishCategory) {
			case 'winner':
				basePoints = 50;
				break;
			case 'top5':
				basePoints = 30;
				break;
			case 'top10':
				basePoints = 20;
				break;
			case 'made_cut':
				basePoints = 10;
				break;
			case 'missed_cut':
				basePoints = 0;
				break;
		}

		const bonusMultiplier = golfer.hasOddsBonus ? 1.5 : 1;
		return { golferId, basePoints, bonusMultiplier, totalPoints: basePoints * bonusMultiplier };
	});

	const rawPoints = breakdown.reduce((s, g) => s + g.totalPoints, 0);
	const budgetSpent = picks.reduce((s, id) => s + (golferMap.get(id)?.cost ?? 0), 0);
	const budgetRemaining = Math.max(0, 100 - budgetSpent);
	const budgetMultiplier = 1 + budgetRemaining / 100;

	return {
		participantId,
		rawPoints,
		budgetSpent,
		budgetRemaining,
		budgetMultiplier,
		adjustedPoints: rawPoints * budgetMultiplier,
		breakdown
	};
}

export function determineLongshotBonusWinner(
	golferResults: AppData['tournament']['golferResults'],
	golferMap: Map<string, Golfer>
): string | null {
	let best: Golfer | null = null;

	for (const [golferId, result] of Object.entries(golferResults)) {
		if (!result.madeCut) continue;
		const golfer = golferMap.get(golferId);
		if (!golfer?.isLongshotEligible) continue;
		if (!best || golfer.decimalOdds > best.decimalOdds) {
			best = golfer;
		}
	}

	return best?.id ?? null;
}

export function calculateLongshotScore(
	participantId: string,
	assignments: string[],
	golferResults: AppData['tournament']['golferResults'],
	longshotBonusWinnerId: string | null
): LongshotScore {
	const breakdown: GolferLongshotScore[] = assignments.map((golferId) => {
		const result = golferResults[golferId];

		if (!result) {
			return { golferId, basePoints: 0, longshotBonus: 0, totalPoints: 0 };
		}

		let basePoints = 0;
		switch (result.finishCategory) {
			case 'winner':
				basePoints = 100;
				break;
			case 'top5':
				basePoints = 50;
				break;
			case 'top10':
				basePoints = 25;
				break;
			case 'made_cut':
				basePoints = 10;
				break;
			case 'missed_cut':
				basePoints = 0;
				break;
		}

		const longshotBonus = golferId === longshotBonusWinnerId ? 20 : 0;
		return { golferId, basePoints, longshotBonus, totalPoints: basePoints + longshotBonus };
	});

	return {
		participantId,
		rawPoints: breakdown.reduce((s, g) => s + g.totalPoints, 0),
		breakdown
	};
}

export function calculatePropBetScore(
	participantId: string,
	answers: PropBetAnswers,
	outcomes: PropBetOutcomes
): PropBetScore {
	const keys = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;
	let correctAnswers = 0;

	for (const key of keys) {
		if (answers[key] !== null && outcomes[key] !== null && answers[key] === outcomes[key]) {
			correctAnswers++;
		}
	}

	return { participantId, rawPoints: correctAnswers * 10, correctAnswers };
}

export function calculateAllScores(
	appData: AppData,
	golferMap: Map<string, Golfer>
): ParticipantScores[] {
	const { participants, tournament } = appData;
	const { golferResults, propBetOutcomes, longshotBonusWinnerId } = tournament;

	const scores: ParticipantScores[] = participants.map((participant) => {
		const oddsDraft = calculateOddsDraftScore(
			participant.id,
			participant.oddsDraftPicks,
			golferResults,
			golferMap
		);

		const longshot = calculateLongshotScore(
			participant.id,
			participant.longshotAssignments,
			golferResults,
			longshotBonusWinnerId
		);

		const propBet = calculatePropBetScore(
			participant.id,
			participant.propBetAnswers,
			propBetOutcomes
		);

		const overall: OverallScore = {
			participantId: participant.id,
			oddsDraftWeighted: oddsDraft.adjustedPoints * 0.6,
			longshotWeighted: longshot.rawPoints * 0.25,
			propBetWeighted: propBet.rawPoints * 0.15,
			total:
				oddsDraft.adjustedPoints * 0.6 +
				longshot.rawPoints * 0.25 +
				propBet.rawPoints * 0.15,
			rank: 0
		};

		return { participant, oddsDraft, longshot, propBet, overall };
	});

	scores.sort((a, b) => b.overall.total - a.overall.total);

	let rank = 1;
	for (let i = 0; i < scores.length; i++) {
		if (i > 0 && scores[i].overall.total < scores[i - 1].overall.total) {
			rank = i + 1;
		}
		scores[i].overall.rank = rank;
	}

	return scores;
}
