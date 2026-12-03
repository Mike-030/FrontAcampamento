<script>
	import Dashboard from '$lib/Dashboard.svelte';
	import { token } from '$lib/stores/auth.js';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!$token) {
			goto('/?login=true');
		}
	});
</script>

<svelte:head>
	<title>Comunidade São Miguel Arcanjo</title>
</svelte:head>

{#if $token}
	<Dashboard />
{/if}
