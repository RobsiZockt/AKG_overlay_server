<script>
  import RankSlot from './RankSlot.svelte';
  let { extra, count = 3 } = $props();
  const slots = $derived(Array.from({ length: count }, (_, i) => extra[i] ?? null));
</script>

<div class="slots">
  {#each slots as slot}
    <RankSlot {slot} />
  {/each}
</div>

<style>
  .slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; flex: none; }
</style>
