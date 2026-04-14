<script lang="ts">
	import type { PageData } from './$types';
	import { PHASE_LABELS, PHASE_ORDER } from '$lib/types';

	interface Props {
		data: PageData;
	}
	let { data }: Props = $props();

	const NEXT_ROUTE: Record<string, string> = {
		setup: '/setup',
		longshot: '/longshot',
		in_progress: '/results',
		complete: '/leaderboard'
	};

	const steps = $derived([
		{
			label: 'Participants & Picks',
			value: `${data.participantCount} entered · ${data.picksComplete}/${data.participantCount} picks complete`,
			done: data.picksComplete === data.participantCount && data.participantCount > 0,
			minPhase: 'setup'
		},
		{
			label: 'Longshot Lottery',
			value: `${data.longshotAssigned}/${data.participantCount} assigned`,
			done: data.longshotAssigned === data.participantCount && data.participantCount > 0,
			minPhase: 'longshot'
		},
		{
			label: 'Results',
			value: `${data.resultsEntered}/${data.totalGolfers} golfers entered`,
			done: data.phase === 'complete',
			minPhase: 'in_progress'
		}
	]);

	function isUnlocked(minPhase: string): boolean {
		return PHASE_ORDER.indexOf(data.phase) >= PHASE_ORDER.indexOf(minPhase as never);
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-stone-800">Dashboard</h1>
			<p class="text-stone-500">2026 Masters Tournament Game</p>
		</div>
		<div class="flex items-center gap-2 rounded-full bg-green-100 px-4 py-2">
			<span class="h-2 w-2 rounded-full bg-green-500"></span>
			<span class="text-sm font-medium text-green-800"
				>{PHASE_LABELS[data.phase]}</span
			>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each steps as step (step.minPhase)}
			{@const unlocked = isUnlocked(step.minPhase)}
			<div
				class="rounded-xl border bg-white p-5 shadow-sm {step.done
					? 'border-green-200'
					: unlocked
						? 'border-stone-200'
						: 'border-stone-100 opacity-50'}"
			>
				<div class="flex items-start justify-between">
					<div>
						<p class="text-sm font-medium text-stone-500">{step.label}</p>
						<p class="mt-1 text-lg font-semibold text-stone-800">{step.value}</p>
					</div>
					{#if step.done}
						<span class="text-xl">✅</span>
					{:else if unlocked}
						<span class="text-xl">🔓</span>
					{:else}
						<span class="text-xl">🔒</span>
					{/if}
				</div>
			</div>
		{/each}
	</div>

	<div class="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
		<h2 class="mb-1 text-base font-semibold text-stone-700">Continue</h2>
		<p class="mb-4 text-sm text-stone-500">
			Current phase: <strong>{PHASE_LABELS[data.phase]}</strong>
		</p>
		<a
			href={NEXT_ROUTE[data.phase]}
			class="inline-block rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-800"
		>
			Go to {PHASE_LABELS[data.phase]} →
		</a>
	</div>

	<div class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
		<h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-stone-600">Game Rules</h2>
		<div class="grid gap-6 text-sm sm:grid-cols-3">
			<div class="space-y-2">
				<p class="font-semibold text-green-800">Odds Draft <span class="font-normal text-stone-400">(60%)</span></p>
				<p class="text-stone-500">100pt budget · pick 5 golfers</p>
				<ul class="space-y-0.5 text-xs text-stone-500">
					<li>&lt;10/1 = <strong class="text-stone-700">50pts</strong></li>
					<li>10–20/1 = <strong class="text-stone-700">40pts</strong></li>
					<li>20–40/1 = <strong class="text-stone-700">20pts</strong></li>
					<li>40–80/1 = <strong class="text-stone-700">10pts</strong></li>
					<li>80/1+ = <strong class="text-stone-700">5pts</strong></li>
				</ul>
				<p class="text-xs text-stone-500">Win +50 · Top 5 +30 · Top 10 +20 · Cut +10</p>
				<p class="text-xs text-amber-600">★ 40/1+ golfers score ×1.5</p>
				<p class="text-xs text-blue-600">Unspent budget = score multiplier<br/>(e.g. 25pts left → ×1.25)</p>
			</div>
			<div class="space-y-2">
				<p class="font-semibold text-green-800">Longshot Lottery <span class="font-normal text-stone-400">(25%)</span></p>
				<p class="text-stone-500">2 random 50/1+ golfers assigned per player</p>
				<p class="text-xs text-stone-500">Win 100 · Top 5 50 · Top 10 25 · Cut 10</p>
				<p class="text-xs text-amber-600">+20pts bonus for longest-odds cut-maker</p>
			</div>
			<div class="space-y-2">
				<p class="font-semibold text-green-800">Prop Bets <span class="font-normal text-stone-400">(15%)</span></p>
				<p class="text-stone-500">5 yes/no questions answered before Round 1</p>
				<p class="text-xs text-stone-500">10pts per correct answer · max 50pts</p>
			</div>
		</div>
	</div>
</div>
