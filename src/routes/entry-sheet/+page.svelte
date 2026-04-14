<script lang="ts">
	import { GOLFERS } from '$lib/data/golfers';
	import { PROP_BET_QUESTIONS, TIER_COSTS } from '$lib/types';

	const TIERS = [
		{ key: 'sub10', label: 'Favourites', odds: '<10/1', cost: TIER_COSTS.sub10 },
		{ key: 'tier10', label: 'Strong Contenders', odds: '10–20/1', cost: TIER_COSTS.tier10 },
		{ key: 'tier20', label: 'Mid-range', odds: '20–40/1', cost: TIER_COSTS.tier20 },
		{ key: 'tier40', label: 'Longshots ★', odds: '40–80/1', cost: TIER_COSTS.tier40 },
		{ key: 'tier80', label: 'Big Longshots ★', odds: '80/1+', cost: TIER_COSTS.tier80 }
	] as const;

	function golfersInTier(tier: string) {
		return GOLFERS.filter((g) => g.tier === tier);
	}
</script>

<svelte:head>
	<title>Masters 2026 — Entry Sheet</title>
</svelte:head>

<!-- Print button — hidden when printing -->
<div class="print:hidden sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3 shadow-sm">
	<span class="text-sm text-stone-500">Share this page or print it — people circle their picks and reply to you.</span>
	<button
		onclick={() => window.print()}
		class="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
	>
		Print / Save as PDF
	</button>
</div>

<div class="mx-auto max-w-4xl px-6 py-8 print:p-0 print:max-w-none">

	<!-- Header -->
	<div class="mb-6 border-b-2 border-green-800 pb-4">
		<h1 class="text-3xl font-bold text-green-800">⛳ Masters 2026 — Entry Sheet</h1>
		<div class="mt-3 flex items-center gap-8 text-sm text-stone-600">
			<span>Name: <span class="inline-block w-48 border-b border-stone-400">&nbsp;</span></span>
		</div>
	</div>

	<!-- Rules summary -->
	<div class="mb-6 grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm sm:grid-cols-3 print:rounded-none print:border print:border-stone-300">
		<div>
			<p class="font-bold text-green-800">Odds Draft</p>
			<p class="mt-1 text-stone-600">Pick <strong>5 golfers</strong> within a <strong>100pt budget</strong>.</p>
			<p class="mt-1 text-stone-600">Win +50 · Top 5 +30 · Top 10 +20 · Cut +10</p>
			<p class="mt-1 text-amber-700">★ 40/1+ golfers score ×1.5</p>
			<p class="mt-1 text-blue-700">Unspent budget = score multiplier</p>
		</div>
		<div>
			<p class="font-bold text-green-800">Longshot Lottery</p>
			<p class="mt-1 text-stone-600">2 random 50/1+ golfers assigned to you.</p>
			<p class="mt-1 text-stone-600">Win 100 · Top 5 50 · Top 10 25 · Cut 10</p>
		</div>
		<div>
			<p class="font-bold text-green-800">Prop Bets</p>
			<p class="mt-1 text-stone-600">Answer all 5 questions Yes or No. 10pts each.</p>
		</div>
	</div>

	<!-- Picks section -->
	<div class="mb-6">
		<div class="mb-3 flex items-baseline justify-between">
			<h2 class="text-lg font-bold text-stone-800">Your 5 Picks — 100pt Budget</h2>
			<span class="text-xs text-stone-400">Circle up to 5 · stay within budget</span>
		</div>

		<!-- Budget tracker boxes -->
		<div class="mb-4 flex flex-wrap gap-2 text-xs">
			<span class="font-semibold text-stone-600">Budget tracker:</span>
			{#each ['Pick 1', 'Pick 2', 'Pick 3', 'Pick 4', 'Pick 5'] as label, i (i)}
				<span class="rounded border border-stone-300 px-2 py-1 text-stone-500">
					{label}: <span class="inline-block w-8 border-b border-stone-400">&nbsp;</span>pts
				</span>
			{/each}
			<span class="rounded border border-stone-300 px-2 py-1 text-stone-500">
				Total: <span class="inline-block w-8 border-b border-stone-400">&nbsp;</span>/100
			</span>
		</div>

		<!-- Golfer list by tier -->
		<div class="space-y-4">
			{#each TIERS as tier (tier.key)}
				{@const golfers = golfersInTier(tier.key)}
				<div class="overflow-hidden rounded-lg border border-stone-200 print:rounded-none">
					<div class="flex items-center justify-between border-b border-stone-200 px-3 py-2
						{tier.key === 'sub10' ? 'bg-red-50' : tier.key === 'tier10' ? 'bg-orange-50' : tier.key === 'tier20' ? 'bg-yellow-50' : tier.key === 'tier40' ? 'bg-green-50' : 'bg-blue-50'}">
						<span class="font-semibold text-stone-800">{tier.label}</span>
						<span class="text-sm font-bold text-stone-600">{tier.odds} — <span class="text-green-700">{tier.cost}pts each</span></span>
					</div>
					<div class="grid grid-cols-2 divide-x divide-stone-100 sm:grid-cols-3 lg:grid-cols-4">
						{#each golfers as g (g.id)}
							<div class="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-stone-50">
								<span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-stone-400 text-xs print:border-stone-500">&nbsp;</span>
								<span class="text-stone-800">{g.name}</span>
								<span class="ml-auto shrink-0 text-xs text-stone-400">{g.odds}</span>
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Prop Bets -->
	<div class="mb-6">
		<h2 class="mb-3 text-lg font-bold text-stone-800">Prop Bets — Circle Yes or No</h2>
		<div class="space-y-2 rounded-xl border border-stone-200 p-4 print:rounded-none">
			{#each PROP_BET_QUESTIONS as q, i (q.key)}
				<div class="flex items-center justify-between gap-4 border-b border-stone-100 pb-2 last:border-0 last:pb-0">
					<span class="text-sm text-stone-700">
						<strong>Q{i + 1}.</strong> {q.label}
					</span>
					<div class="flex shrink-0 gap-4 text-sm font-semibold">
						<span class="rounded-full border border-stone-400 px-3 py-0.5 text-stone-600">Yes</span>
						<span class="rounded-full border border-stone-400 px-3 py-0.5 text-stone-600">No</span>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Footer note -->
	<p class="text-center text-xs text-stone-400 print:mt-4">
		★ = odds bonus golfer (40/1+) · all scores weighted: Odds Draft 60% · Longshot 25% · Props 15%
	</p>
</div>

<style>
	@media print {
		:global(header),
		:global(nav) {
			display: none !important;
		}
	}
</style>
