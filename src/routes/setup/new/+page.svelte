<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import type { OddsTier } from '$lib/types';
	import { TIER_LABELS, PROP_BET_QUESTIONS } from '$lib/types';

	interface Props {
		data: PageData;
		form: ActionData;
	}
	let { data, form }: Props = $props();

	let name = $state('');
	let picks = $state<string[]>([]);
	let search = $state('');
	let tierFilter = $state<OddsTier | 'all'>('all');
	let propAnswers = $state<Record<string, boolean | null>>(
		untrack(() => Object.fromEntries(PROP_BET_QUESTIONS.map(({ key }) => [key, null])))
	);

	const budgetUsed = $derived(
		picks.reduce((sum, id) => {
			const g = data.golfers.find((g) => g.id === id);
			return sum + (g?.cost ?? 0);
		}, 0)
	);
	const budgetRemaining = $derived(Math.max(0, 100 - budgetUsed));
	const budgetMultiplier = $derived(1 + budgetRemaining / 100);
	const isValid = $derived(name.trim().length > 0 && picks.length === 5 && 100 - budgetUsed >= 0);

	const filteredGolfers = $derived(
		data.golfers.filter((g) => {
			const matchesSearch = g.name.toLowerCase().includes(search.toLowerCase());
			const matchesTier = tierFilter === 'all' || g.tier === tierFilter;
			return matchesSearch && matchesTier;
		})
	);

	function togglePick(id: string) {
		if (picks.includes(id)) {
			picks = picks.filter((p) => p !== id);
		} else if (picks.length < 5) {
			picks = [...picks, id];
		}
	}

	function setProp(key: string, value: boolean) {
		propAnswers[key] = propAnswers[key] === value ? null : value;
	}

	const TIER_BG: Record<OddsTier, string> = {
		sub10: 'bg-red-100 text-red-800 border-red-200',
		tier10: 'bg-orange-100 text-orange-800 border-orange-200',
		tier20: 'bg-yellow-100 text-yellow-800 border-yellow-200',
		tier40: 'bg-green-100 text-green-800 border-green-200',
		tier80: 'bg-blue-100 text-blue-800 border-blue-200'
	};
</script>

<div class="space-y-6">
	<div class="flex items-center gap-3">
		<a href="/setup" class="text-sm text-stone-400 hover:text-stone-600">← Participants</a>
		<h1 class="text-2xl font-bold text-stone-800">Add Participant</h1>
	</div>

	{#if form?.error}
		<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
			{form.error}
		</div>
	{/if}

	<form method="POST" action="?/save" use:enhance class="space-y-6">
		<!-- Hidden picks inputs -->
		{#each picks as id (id)}
			<input type="hidden" name="picks" value={id} />
		{/each}
		<!-- Hidden prop answers -->
		{#each PROP_BET_QUESTIONS as { key } (key)}
			<input type="hidden" name="prop_{key}" value={propAnswers[key] === null ? '' : String(propAnswers[key])} />
		{/each}

		<!-- Name -->
		<div class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
			<label class="block text-sm font-semibold text-stone-700 mb-2" for="name">Name</label>
			<input
				id="name"
				type="text"
				name="name"
				bind:value={name}
				placeholder="Enter participant name..."
				required
				class="w-full max-w-sm rounded-lg border border-stone-300 px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
			/>
		</div>

		<!-- Prop Bets -->
		<div class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
			<h2 class="mb-1 text-base font-semibold text-stone-700">Prop Bets</h2>
			<p class="mb-4 text-sm text-stone-500">5 yes/no questions — 10pts each if correct.</p>
			<div class="space-y-3">
				{#each PROP_BET_QUESTIONS as q, i (q.key)}
					{@const val = propAnswers[q.key]}
					<div class="flex items-center justify-between gap-4">
						<span class="text-sm text-stone-700">
							<strong>Q{i + 1}:</strong> {q.label}
						</span>
						<div class="inline-flex shrink-0 overflow-hidden rounded-lg border border-stone-200 text-xs font-semibold">
							<button
								type="button"
								onclick={() => setProp(q.key, true)}
								class="px-4 py-1.5 transition-colors {val === true ? 'bg-green-600 text-white' : 'bg-white text-stone-500 hover:bg-green-50'}"
							>Yes</button>
							<button
								type="button"
								onclick={() => setProp(q.key, false)}
								class="border-l border-stone-200 px-4 py-1.5 transition-colors {val === false ? 'bg-red-500 text-white' : 'bg-white text-stone-500 hover:bg-red-50'}"
							>No</button>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Picks -->
		<div class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
			<div class="mb-3 flex items-center justify-between">
				<div>
					<h2 class="text-base font-semibold text-stone-700">Picks ({picks.length}/5)</h2>
					<p class="text-sm text-stone-500">100pt budget. 40/1+ golfers earn a ×1.5 odds bonus. Unspent budget earns a score multiplier.</p>
				</div>
				<div class="text-right text-sm">
					<span class="{100 - budgetUsed < 0 ? 'font-semibold text-red-600' : 'text-stone-500'}">
						{budgetUsed}/100 pts
						{#if 100 - budgetUsed < 0}· {Math.abs(100 - budgetUsed)} over!{:else}· {budgetRemaining} left{/if}
					</span>
					{#if picks.length === 5 && budgetRemaining > 0}
						<div class="font-semibold text-blue-600">×{budgetMultiplier.toFixed(2)} score multiplier</div>
					{/if}
				</div>
			</div>

			<div class="mb-4 h-2.5 rounded-full bg-stone-100">
				<div
					class="h-2.5 rounded-full transition-all {100 - budgetUsed < 0 ? 'bg-red-500' : budgetUsed === 100 ? 'bg-green-600' : 'bg-green-400'}"
					style="width: {Math.min((budgetUsed / 100) * 100, 100)}%"
				></div>
			</div>

			{#if picks.length > 0}
				<div class="mb-4 flex flex-wrap gap-2">
					{#each picks as id (id)}
						{@const g = data.golfers.find((g) => g.id === id)}
						{#if g}
							<div class="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm">
								<span class="text-stone-800">{g.name}</span>
								<span class="text-xs text-stone-400">{g.odds}</span>
								<button type="button" onclick={() => togglePick(id)} class="ml-1 text-stone-400 hover:text-red-500">×</button>
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</div>

		<!-- Golfer search + table -->
		<div class="space-y-3">
			<div class="flex flex-wrap items-center gap-2">
				<input
					type="text"
					bind:value={search}
					placeholder="Search golfers..."
					class="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
				/>
				<button
					type="button"
					onclick={() => (tierFilter = 'all')}
					class="rounded-lg border px-3 py-2 text-sm {tierFilter === 'all' ? 'border-green-600 bg-green-600 text-white' : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-50'}"
				>All</button>
				{#each Object.entries(TIER_LABELS) as [tier, label] (tier)}
					<button
						type="button"
						onclick={() => (tierFilter = tier as OddsTier)}
						class="rounded-lg border px-3 py-2 text-sm {tierFilter === tier ? 'border-green-600 bg-green-600 text-white' : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-50'}"
					>{label}</button>
				{/each}
			</div>

			<div class="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
				<table class="w-full text-sm">
					<thead class="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
						<tr>
							<th class="px-4 py-2.5 text-left">Player</th>
							<th class="px-4 py-2.5 text-center">Odds</th>
							<th class="px-4 py-2.5 text-center">Tier</th>
							<th class="px-4 py-2.5 text-center">Cost</th>
							<th class="px-4 py-2.5 text-center">Pick</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-stone-100">
						{#each filteredGolfers as g (g.id)}
							{@const selected = picks.includes(g.id)}
							{@const canAfford = budgetRemaining >= g.cost || selected}
							{@const picksFull = picks.length >= 5 && !selected}
							<tr class="{selected ? 'bg-green-50' : ''} {(!canAfford || picksFull) && !selected ? 'opacity-40' : ''}">
								<td class="px-4 py-2.5 font-medium text-stone-800">
									{g.name}
									{#if g.hasOddsBonus}<span class="ml-1 text-xs text-amber-500" title="Odds bonus">★</span>{/if}
								</td>
								<td class="px-4 py-2.5 text-center text-stone-600">{g.odds}</td>
								<td class="px-4 py-2.5 text-center">
									<span class="rounded border px-1.5 py-0.5 text-xs font-medium {TIER_BG[g.tier]}">{TIER_LABELS[g.tier]}</span>
								</td>
								<td class="px-4 py-2.5 text-center font-semibold text-stone-700">{g.cost}pts</td>
								<td class="px-4 py-2.5 text-center">
									<button
										type="button"
										onclick={() => togglePick(g.id)}
										disabled={(!canAfford || picksFull) && !selected}
										class="rounded-lg px-3 py-1 text-xs font-semibold transition-colors
											{selected ? 'bg-green-600 text-white hover:bg-red-500' : canAfford && !picksFull ? 'bg-stone-100 text-stone-700 hover:bg-green-100 hover:text-green-800' : 'cursor-not-allowed bg-stone-50 text-stone-300'}"
									>{selected ? 'Remove' : 'Add'}</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<div class="flex justify-end">
			<button
				type="submit"
				disabled={!isValid}
				class="rounded-lg px-6 py-2.5 text-sm font-semibold text-white shadow transition-colors
					{isValid ? 'bg-green-700 hover:bg-green-800' : 'cursor-not-allowed bg-stone-300'}"
			>
				Save Participant
			</button>
		</div>
	</form>
</div>
