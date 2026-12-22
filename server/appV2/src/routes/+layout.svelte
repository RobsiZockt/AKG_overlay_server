<script>
	import './layout.css';
 	import "../app.css";
	export let data;
	//import {sse} from '$lib/stores/createSSEStore'

  import { onMount, onDestroy } from 'svelte';
  
  onMount(() => {;
	//sse.connect();
  });

  onDestroy(() => {
  });


</script>

<!-- src/routes/+layout.svelte -->

{#if data.isCaster}
	<div><slot></slot></div>
{:else if data.isPublic}
<!---->
{:else if data.isOverlay}
<div><slot></slot></div>
{:else if data.isOW}
<div><slot></slot></div>
{:else}
<!---->
{/if}
