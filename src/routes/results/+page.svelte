<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { PROP_BET_QUESTIONS, type PropBetOutcomes } from '$lib/types';

	interface Props {
		data: PageData;
		form: ActionData;
	}
	let { data, form }: Props = $props();

	// Golfer result state: 'tbd' | 'mc' | '1' | '2' ...
	let resultValues = $state<Record<string, string>>(
		untrack(() =>
			Object.fromEntries(
				data.golfers.map((g) => {
					const r = data.golferResults[g.id];
					if (!r) return [g.id, 'tbd'];
					if (!r.madeCut) return [g.id, 'mc'];
					if (r.finishPosition === null) return [g.id, 'mc_tbd'];
					return [g.id, String(r.finishPosition)];
				})
			)
		)
	);

	// Prop bet outcome state
	let outcomeValues = $state<Record<string, boolean | null>>(
		untrack(() =>
			Object.fromEntries(
				PROP_BET_QUESTIONS.map(({ key }) => [key, data.propBetOutcomes[key as keyof PropBetOutcomes]])
			)
		)
	);

	function setOutcome(key: string, value: boolean) {
		outcomeValues[key] = outcomeValues[key] === value ? null : value;
	}

	const resultsEntered = $derived(
		Object.values(resultValues).filter((v) => v !== 'tbd').length
	);

	// Group golfers by tier for display
	const tierGroups = $derived.by(() => {
		const groups: Record<string, typeof data.golfers> = {};
		for (const g of data.golfers) {
			if (!groups[g.tier]) groups[g.tier] = [];
			groups[g.tier].push(g);
		}
		return groups;
	});

	const TIER_ORDER = ['sub10', 'tier10', 'tier20', 'tier40', 'tier80'];
	const TIER_NAMES: Record<string, string> = {
		sub10: 'Favourites (<10/1)',
		tier10: 'Strong Contenders (10–20/1)',
		tier20: 'Mid-range (20–40/1)',
		tier40: 'Longshots (40–80/1)',
		tier80: 'Big Longshots (80/1+)'
	};
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-stone-800">Tournament Results</h1>
			<p class="text-stone-500">Enter finishing positions and prop bet outcomes as results come in.</p>
		</div>
		<span class="text-sm text-stone-400">{resultsEntered}/{data.golfers.length} entered</span>
	</div>

	{#if form?.success}
		<div class="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
			Results saved.
		</div>
	{/if}

	<form method="POST" action="?/saveResults" use:enhance class="space-y-6">
		<!-- Hidden inputs for outcome values -->
		{#each PROP_BET_QUESTIONS as { key } (key)}
			<input
				type="hidden"
				name="outcome_{key}"
				value={outcomeValues[key] === null ? '' : String(outcomeValues[key])}
			/>
		{/each}

		<!-- Prop Bet Outcomes -->
		<div class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
			<h2 class="mb-4 text-base font-semibold text-stone-700">Prop Bet Outcomes</h2>
			<div class="space-y-3">
				{#each PROP_BET_QUESTIONS as q, i (q.key)}
					{@const val = outcomeValues[q.key]}
					<div class="flex items-center justify-between gap-4">
						<span class="text-sm text-stone-700">
							<strong>Q{i + 1}:</strong> {q.label}
						</span>
						<div class="inline-flex rounded-lg border border-stone-200 overflow-hidden text-xs font-semibold shrink-0">
							<button
								type="button"
								onclick={() => setOutcome(q.key, true)}
								class="px-4 py-1.5 transition-colors {val === true
									? 'bg-green-600 text-white'
									: 'bg-white text-stone-500 hover:bg-green-50'}"
							>
								Yes
							</button>
							<button
								type="button"
								onclick={() => setOutcome(q.key, false)}
								class="px-4 py-1.5 border-l border-stone-200 transition-colors {val === false
									? 'bg-red-500 text-white'
									: 'bg-white text-stone-500 hover:bg-red-50'}"
							>
								No
							</button>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Golfer Results grouped by tier -->
		{#each TIER_ORDER as tier (tier)}
			{@const group = data.golfers.filter((g) => g.tier === tier)}
			<div class="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
				<div class="border-b border-stone-100 bg-stone-50 px-5 py-2.5">
					<h2 class="text-sm font-semibold text-stone-600">{TIER_NAMES[tier]}</h2>
				</div>
				<table class="w-full text-sm">
					<tbody class="divide-y divide-stone-100">
						{#each group as g (g.id)}
							{@const val = resultValues[g.id]}
							<tr class="{val !== 'tbd' ? 'bg-stone-50' : ''}">
								<td class="px-5 py-2.5 font-medium text-stone-800">
									{g.name}
									<span class="ml-1 text-xs text-stone-400">{g.odds}</span>
								</td>
								<td class="px-5 py-2.5 text-right">
									<div class="inline-flex items-center gap-2">
										<select
											name="result_{g.id}"
											bind:value={resultValues[g.id]}
											class="rounded border border-stone-300 px-2 py-1 text-sm focus:border-green-500 focus:outline-none"
										>
											<option value="tbd">— TBD —</option>
											<option value="mc_tbd">Made Cut (position TBD)</option>
											<option value="mc">MC (Missed Cut)</option>
											{#each Array.from({ length: 92 }, (_, i) => i + 1) as pos (pos)}
												<option value={String(pos)}>T{pos}</option>
											{/each}
										</select>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/each}

		<div class="flex items-center justify-between">
			<button
				type="submit"
				class="rounded-lg bg-green-700 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-green-800"
			>
				Save Results
			</button>

			{#if data.phase === 'in_progress'}
				<button
					formaction="?/completeTournament"
					type="submit"
					class="rounded-lg bg-yellow-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-yellow-700"
				>
					Mark Tournament Complete →
				</button>
			{/if}
		</div>
	</form>
</div>
