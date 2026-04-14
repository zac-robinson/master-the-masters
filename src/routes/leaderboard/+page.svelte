<script lang="ts">
	import type { PageData } from './$types';
	import { PROP_BET_QUESTIONS } from '$lib/types';

	interface Props {
		data: PageData;
	}
	let { data }: Props = $props();

	let activeTab = $state<'overall' | 'draft' | 'longshot' | 'props'>('overall');

	function fmt(n: number): string {
		return n % 1 === 0 ? String(n) : n.toFixed(1);
	}

	const RANK_BG: Record<number, string> = {
		1: 'bg-yellow-50 border-yellow-300',
		2: 'bg-stone-50 border-stone-300',
		3: 'bg-orange-50 border-orange-200'
	};
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-stone-800">Leaderboard</h1>
		<p class="text-stone-500">
			{data.phase === 'complete' ? 'Final results' : 'Live standings — updating as results come in'}
		</p>
	</div>

	<!-- Tabs -->
	<div class="flex gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1 w-fit">
		{#each [['overall', 'Overall'], ['draft', 'Odds Draft'], ['longshot', 'Longshot'], ['props', 'Props']] as [id, label] (id)}
			<button
				type="button"
				onclick={() => (activeTab = id as typeof activeTab)}
				class="rounded-lg px-4 py-2 text-sm font-medium transition-colors {activeTab === id
					? 'bg-white text-green-800 shadow-sm'
					: 'text-stone-500 hover:text-stone-700'}"
			>
				{label}
			</button>
		{/each}
	</div>

	{#if data.scores.length === 0}
		<div class="rounded-xl border border-stone-200 bg-white p-8 text-center text-stone-400">
			No participants yet.
		</div>
	{:else}
		<!-- OVERALL TAB -->
		{#if activeTab === 'overall'}
			<div class="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
				<table class="w-full text-sm">
					<thead class="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
						<tr>
							<th class="px-5 py-3 text-left">Rank</th>
							<th class="px-5 py-3 text-left">Participant</th>
							<th class="px-5 py-3 text-right">Draft (60%)</th>
							<th class="px-5 py-3 text-right">Longshot (25%)</th>
							<th class="px-5 py-3 text-right">Props (15%)</th>
							<th class="px-5 py-3 text-right font-bold text-stone-700">Total</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-stone-100">
						{#each data.scores as s (s.participant.id)}
							<tr class="{RANK_BG[s.overall.rank] ?? ''} border-l-2 {s.overall.rank === 1 ? 'border-l-yellow-400' : 'border-l-transparent'}">
								<td class="px-5 py-3 font-bold text-stone-600">
									{s.overall.rank === 1 ? '🏆' : s.overall.rank === 2 ? '🥈' : s.overall.rank === 3 ? '🥉' : s.overall.rank}
								</td>
								<td class="px-5 py-3 font-semibold text-stone-800">{s.participant.name}</td>
								<td class="px-5 py-3 text-right text-stone-600">{fmt(s.overall.oddsDraftWeighted)}</td>
								<td class="px-5 py-3 text-right text-stone-600">{fmt(s.overall.longshotWeighted)}</td>
								<td class="px-5 py-3 text-right text-stone-600">{fmt(s.overall.propBetWeighted)}</td>
								<td class="px-5 py-3 text-right font-bold text-stone-900">{fmt(s.overall.total)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}

		<!-- ODDS DRAFT TAB -->
		{#if activeTab === 'draft'}
			<div class="space-y-4">
				{#each data.scores as s (s.participant.id)}
					<div class="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
						<div class="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-5 py-3">
							<span class="font-semibold text-stone-800">
								#{s.overall.rank} {s.participant.name}
							</span>
							<div class="flex items-center gap-3 text-sm">
								<span class="text-stone-400">
									{s.oddsDraft.rawPoints} pts
									{#if s.oddsDraft.budgetMultiplier > 1}
										× {fmt(s.oddsDraft.budgetMultiplier)}
									{/if}
								</span>
								<span class="font-bold text-green-700">{fmt(s.oddsDraft.adjustedPoints)} pts</span>
							</div>
						</div>
						<table class="w-full text-sm">
							<thead class="text-xs text-stone-400 uppercase tracking-wider">
								<tr>
									<th class="px-5 py-2 text-left">Golfer</th>
									<th class="px-5 py-2 text-right">Base</th>
									<th class="px-5 py-2 text-right">Odds bonus</th>
									<th class="px-5 py-2 text-right">Total</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-stone-100">
								{#each s.oddsDraft.breakdown as g (g.golferId)}
									{@const golfer = data.golferMap[g.golferId]}
									<tr>
										<td class="px-5 py-2 text-stone-700">
											{golfer?.name ?? g.golferId}
											{#if g.bonusMultiplier > 1}
												<span class="ml-1 text-xs text-amber-500">★</span>
											{/if}
										</td>
										<td class="px-5 py-2 text-right text-stone-500">{g.basePoints}</td>
										<td class="px-5 py-2 text-right text-stone-500">
											{g.bonusMultiplier > 1 ? `×${g.bonusMultiplier}` : '—'}
										</td>
										<td class="px-5 py-2 text-right font-semibold text-stone-800">{g.totalPoints}</td>
									</tr>
								{/each}
								<!-- Budget multiplier row -->
								{#if s.oddsDraft.budgetRemaining > 0}
									<tr class="bg-blue-50">
										<td class="px-5 py-2 text-blue-700 font-medium" colspan="3">
											Budget efficiency ({s.oddsDraft.budgetRemaining}pts unspent → ×{fmt(s.oddsDraft.budgetMultiplier)})
										</td>
										<td class="px-5 py-2 text-right font-bold text-blue-700">
											{fmt(s.oddsDraft.adjustedPoints - s.oddsDraft.rawPoints)}
										</td>
									</tr>
								{/if}
							</tbody>
						</table>
					</div>
				{/each}
			</div>
		{/if}

		<!-- LONGSHOT TAB -->
		{#if activeTab === 'longshot'}
			{#if data.longshotBonusWinnerId}
				{@const bonusGolfer = data.golferMap[data.longshotBonusWinnerId]}
				<div class="rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm">
					<span class="font-semibold text-amber-800">Longest-odds cut-maker:</span>
					<span class="ml-2 text-amber-700">{bonusGolfer?.name} ({bonusGolfer?.odds}) — +20pts bonus</span>
				</div>
			{/if}

			<div class="space-y-4">
				{#each data.scores as s (s.participant.id)}
					<div class="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
						<div class="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-5 py-3">
							<span class="font-semibold text-stone-800">
								#{s.overall.rank} {s.participant.name}
							</span>
							<span class="text-sm font-bold text-green-700">{fmt(s.longshot.rawPoints)} pts</span>
						</div>
						<table class="w-full text-sm">
							<thead class="text-xs text-stone-400 uppercase tracking-wider">
								<tr>
									<th class="px-5 py-2 text-left">Golfer</th>
									<th class="px-5 py-2 text-right">Base</th>
									<th class="px-5 py-2 text-right">Bonus</th>
									<th class="px-5 py-2 text-right">Total</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-stone-100">
								{#each s.longshot.breakdown as g (g.golferId)}
									{@const golfer = data.golferMap[g.golferId]}
									<tr>
										<td class="px-5 py-2 text-stone-700">{golfer?.name ?? g.golferId}</td>
										<td class="px-5 py-2 text-right text-stone-500">{g.basePoints}</td>
										<td class="px-5 py-2 text-right text-amber-600">
											{g.longshotBonus > 0 ? `+${g.longshotBonus}` : '—'}
										</td>
										<td class="px-5 py-2 text-right font-semibold text-stone-800">{g.totalPoints}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/each}
			</div>
		{/if}

		<!-- PROPS TAB -->
		{#if activeTab === 'props'}
			<div class="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
				<table class="w-full text-sm">
					<thead class="bg-stone-50 text-xs text-stone-500">
						<tr>
							<th class="px-5 py-3 text-left font-semibold uppercase tracking-wider">Participant</th>
							{#each PROP_BET_QUESTIONS as q, i (q.key)}
								<th class="px-3 py-3 text-center font-semibold uppercase tracking-wider">Q{i + 1}</th>
							{/each}
							<th class="px-5 py-3 text-right font-semibold uppercase tracking-wider">Score</th>
						</tr>
						<tr class="border-t border-stone-100">
							<th class="px-5 py-2 text-left text-xs font-normal text-stone-400">Actual outcome →</th>
							{#each PROP_BET_QUESTIONS as { key } (key)}
								{@const outcome = data.propBetOutcomes[key as keyof typeof data.propBetOutcomes]}
								<th class="px-3 py-2 text-center text-xs font-semibold {outcome === true ? 'text-green-600' : outcome === false ? 'text-red-500' : 'text-stone-300'}">
									{outcome === true ? 'YES' : outcome === false ? 'NO' : '—'}
								</th>
							{/each}
							<th></th>
						</tr>
					</thead>
					<tbody class="divide-y divide-stone-100">
						{#each data.scores as s (s.participant.id)}
							<tr>
								<td class="px-5 py-3 font-medium text-stone-800">{s.participant.name}</td>
								{#each PROP_BET_QUESTIONS as { key } (key)}
									{@const answer = s.participant.propBetAnswers[key as keyof typeof s.participant.propBetAnswers]}
									{@const outcome = data.propBetOutcomes[key as keyof typeof data.propBetOutcomes]}
									{@const correct = answer !== null && outcome !== null && answer === outcome}
									{@const wrong = answer !== null && outcome !== null && answer !== outcome}
									<td class="px-3 py-3 text-center">
										<span class="rounded px-2 py-0.5 text-xs font-semibold {correct ? 'bg-green-100 text-green-800' : wrong ? 'bg-red-100 text-red-700' : 'text-stone-400'}">
											{answer === true ? 'Yes' : answer === false ? 'No' : '—'}
										</span>
									</td>
								{/each}
								<td class="px-5 py-3 text-right font-bold text-stone-800">
									{s.propBet.rawPoints}pts
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}
</div>
