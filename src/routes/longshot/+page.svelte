<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { GOLFER_MAP } from '$lib/data/golfers';

	interface Props {
		data: PageData;
		form: ActionData;
	}
	let { data, form }: Props = $props();

	const allAssigned = $derived(data.participants.every((p) => p.longshotAssignments.length === 2));
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-stone-800">Longshot Lottery</h1>
		<p class="text-stone-500">
			Each participant is randomly assigned 2 golfers from the 50/1+ pool ({data.longshotPool
				.length} eligible golfers).
		</p>
	</div>

	{#if form?.error}
		<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
			{form.error}
		</div>
	{/if}

	{#if data.phase === 'longshot'}
		<div class="flex gap-3">
			<form method="POST" action="?/assignLongshots" use:enhance>
				<button
					type="submit"
					class="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
				>
					{allAssigned ? '🔄 Re-assign Randomly' : '🎲 Randomly Assign Golfers'}
				</button>
			</form>

			{#if allAssigned}
				<form method="POST" action="?/lockLongshots" use:enhance>
					<button
						type="submit"
						class="rounded-lg bg-stone-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
					>
						Lock Assignments & Continue →
					</button>
				</form>
			{/if}
		</div>
	{/if}

	<div class="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
		<table class="w-full text-sm">
			<thead class="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
				<tr>
					<th class="px-5 py-3 text-left">Participant</th>
					<th class="px-5 py-3 text-left">Golfer 1</th>
					<th class="px-5 py-3 text-left">Golfer 2</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.participants as participant (participant.id)}
					<tr>
						<td class="px-5 py-3 font-medium text-stone-800">{participant.name}</td>
						{#each [0, 1] as slot (slot)}
							{@const id = participant.longshotAssignments[slot]}
							{@const g = id ? GOLFER_MAP.get(id) : null}
							<td class="px-5 py-3">
								{#if g}
									<div>
										<span class="text-stone-800">{g.name}</span>
										<span class="ml-2 text-xs text-stone-400">{g.odds}</span>
									</div>
								{:else}
									<span class="text-stone-300 italic">Not assigned</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="rounded-xl border border-stone-100 bg-stone-50 p-4">
		<p class="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">Longshot Pool</p>
		<div class="flex flex-wrap gap-1.5">
			{#each data.longshotPool as g (g.id)}
				<span class="rounded border border-stone-200 bg-white px-2 py-0.5 text-xs text-stone-600">
					{g.name} <span class="text-stone-400">{g.odds}</span>
				</span>
			{/each}
		</div>
	</div>
</div>
