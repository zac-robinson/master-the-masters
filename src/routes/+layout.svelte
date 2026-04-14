<script lang="ts">
	import './layout.css';
	import type { LayoutData } from './$types';
	import { page } from '$app/state';
	import { PHASE_ORDER, type TournamentPhase } from '$lib/types';

	interface Props {
		data: LayoutData;
		children: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

	const NAV = [
		{ href: '/setup', label: 'Participants', minPhase: 'setup' as TournamentPhase },
		{ href: '/longshot', label: 'Longshot', minPhase: 'longshot' as TournamentPhase },
		{ href: '/results', label: 'Results', minPhase: 'in_progress' as TournamentPhase },
		{ href: '/leaderboard', label: 'Leaderboard', minPhase: 'in_progress' as TournamentPhase },
		{ href: '/entry-sheet', label: 'Entry Sheet', minPhase: 'setup' as TournamentPhase }
	];

	function isEnabled(minPhase: TournamentPhase): boolean {
		return PHASE_ORDER.indexOf(data.phase) >= PHASE_ORDER.indexOf(minPhase);
	}

	function isActive(href: string): boolean {
		return page.url.pathname.startsWith(href);
	}
</script>

<div class="min-h-screen bg-stone-100">
	<header class="bg-green-800 text-white shadow-lg">
		<div class="mx-auto max-w-7xl px-4">
			<div class="flex items-center justify-between py-3">
				<a href="/" class="flex items-center gap-2">
					<span class="text-xl font-bold text-yellow-400">⛳</span>
					<span class="text-lg font-bold tracking-tight">Master the Masters</span>
					<span class="ml-1 rounded bg-green-700 px-2 py-0.5 text-xs text-green-200"
						>2026</span
					>
				</a>
				<nav class="flex items-center gap-1">
					{#each NAV as item (item.href)}
						{@const enabled = isEnabled(item.minPhase)}
						{@const active = isActive(item.href)}
						{#if enabled}
							<a
								href={item.href}
								class="rounded px-3 py-1.5 text-sm font-medium transition-colors {active
									? 'bg-yellow-500 text-green-900'
									: 'text-green-100 hover:bg-green-700'}"
							>
								{item.label}
							</a>
						{:else}
							<span class="rounded px-3 py-1.5 text-sm font-medium text-green-600 cursor-not-allowed">
								{item.label}
							</span>
						{/if}
					{/each}
				</nav>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-7xl px-4 py-8">
		{@render children()}
	</main>
</div>
