<script>
  let { wins, losses } = $props();
  const rate = $derived(wins + losses ? Math.round((wins / (wins + losses)) * 100) : 0);
</script>

<div class="bar">
  <div class="seg win" style="flex:{wins}"><span class="tk">{rate}% win rate</span></div>
  <div class="seg loss" style="flex:{losses}"></div>
</div>

<style>
  .bar { display: flex; gap: 8px; height: 52px; padding: 0 12px; }
  .seg { transform: skewX(-24deg); height: 100%; display: flex; align-items: center; }
  .win { background: var(--c); padding-left: 36px; font-size: 34px; }
  .win > .tk { transform: skewX(24deg) translateY(.1em); }
  .loss { background: #4b5563; }
</style>
