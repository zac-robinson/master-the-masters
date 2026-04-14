<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { GOLFER_MAP } from '$lib/data/golfers';
	import { PROP_BET_QUESTIONS } from '$lib/types';

	interface Props {
		data: PageData;
		form: ActionData;
	}
	let { data, form }: Props = $props();

	const canEdit = $derived(!['in_progress', 'complete'].includes(data.phase));

	function budgetUsed(picks: string[]): number {
		return picks.reduce((sum, id) => sum + (GOLFER_MAP.get(id)?.cost ?? 0), 0);
	}

	const allPicksComplete = $derived(
		data.participants.length > 0 && data.participants.every((p) => p.oddsDraftPicks.length === 5)
	);

	function propAnsweredCount(p: (typeof data.participants)[0]): number {
		return PROP_BET_QUESTIONS.filter(({ key }) => p.propBetAnswers[key] !== null).length;
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-stone-800">Participants</h1>
			<p class="text-stone-500">Add people one at a time as they come in.</p>
		</div>
		{#if canEdit}
			<a
				href="/setup/new"
				class="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-green-800"
			>
				+ Add Participant
			</a>
		{/if}
	</div>

	{#if form?.error}
		<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
			{form.error}
		</div>
	{/if}

	{#if data.participants.length === 0}
		<div class="rounded-xl border-2 border-dashed border-stone-200 p-12 text-center">
			<p class="text-stone-400">No participants yet.</p>
			{#if canEdit}
				<a
					href="/setup/new"
					class="mt-3 inline-block rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
				>
					Add the first participant
				</a>
			{/if}
		</div>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.participants as p (p.id)}
				{@const used = budgetUsed(p.oddsDraftPicks)}
				{@const picksOk = p.oddsDraftPicks.length === 5}
				{@const propsCount = propAnsweredCount(p)}
				<div class="rounded-xl border bg-white shadow-sm {picksOk ? 'border-green-200' : 'border-amber-200'}">
					<div class="flex items-start justify-between border-b border-stone-100 px-4 py-3">
						<h3 class="font-semibold text-stone-800">{p.name}</h3>
						<div class="flex items-center gap-2">
							{#if picksOk}
								<span class="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">✓ Picks</span>
							{:else}
								<span class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
									{p.oddsDraftPicks.length}/5 picks
								</span>
							{/if}
						</div>
					</div>

					<div class="px-4 py-3 space-y-2">
						{#if p.oddsDraftPicks.length > 0}
							<ul class="space-y-1">
								{#each p.oddsDraftPicks as id (id)}
									{@const g = GOLFER_MAP.get(id)}
									{#if g}
										<li class="flex items-center justify-between text-sm">
											<span class="text-stone-700">{g.name}</span>
											<span class="text-xs text-stone-400">{g.odds} · {g.cost}pts</span>
										</li>
									{/if}
								{/each}
							</ul>
							<div class="h-1.5 rounded-full bg-stone-100">
								<div
									class="h-1.5 rounded-full {used > 100 ? 'bg-red-500' : 'bg-green-500'}"
									style="width: {Math.min((used / 100) * 100, 100)}%"
								></div>
							</div>
							<p class="text-xs text-stone-400">{used}/100 pts · Props: {propsCount}/5 answered</p>
						{:else}
							<p class="text-sm text-stone-400 italic">No picks entered</p>
						{/if}
					</div>

					{#if canEdit}
						<div class="flex items-center justify-between border-t border-stone-100 px-4 py-2.5">
							<a
								href="/setup/{p.id}"
								class="text-sm font-medium text-green-700 hover:text-green-900"
							>
								Edit
							</a>
							<form method="POST" action="?/removeParticipant" use:enhance>
								<input type="hidden" name="id" value={p.id} />
								<button
									type="submit"
									class="text-xs text-red-400 hover:text-red-600"
								>
									Remove
								</button>
							</form>
						</div>
					{/if}
				</div>
			{/each}
		</div>

		{#if data.phase === 'setup'}
			<div class="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-5 py-4">
				<p class="text-sm text-stone-600">
					{#if allPicksComplete}
						All {data.participants.length} participants have their picks. Ready to assign longshots.
					{:else}
						{data.participants.filter((p) => p.oddsDraftPicks.length !== 5).length} participant(s) still need picks.
					{/if}
				</p>
				<form method="POST" action="?/proceedToLongshot" use:enhance>
					<button
						type="submit"
						class="rounded-lg px-5 py-2 text-sm font-semibold text-white shadow transition-colors
							{allPicksComplete ? 'bg-green-700 hover:bg-green-800' : 'cursor-not-allowed bg-stone-300'}"
						disabled={!allPicksComplete}
					>
						Proceed to Longshot →
					</button>
				</form>
			</div>
		{/if}
	{/if}
</div>
