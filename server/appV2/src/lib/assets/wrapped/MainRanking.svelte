<script>
  import Panel from './Panel.svelte';
  import CountUp from '../animations/CountUp.svelte';
  let { ranking } = $props();
</script>

<Panel tag="Current ranking" class="main-ranking">
  <div class="bignum tk">#<CountUp from={ranking.of} to={ranking.rank} /></div>
  <div class="rinfo">
    <span class="tk src">{ranking.source}</span>
    <span class="tk dim">of {ranking.of} teams</span>
    <i class="vline"></i>
    <span class="tk dim small">Rating</span>
    <span class="tk rating">{ranking.rating}</span>
  </div>
</Panel>

<style>
  :global(.panel.main-ranking) { display: flex; align-items: center; gap: 56px; height: 290px; padding-top: 74px; }
  .rinfo { display: flex; flex-direction: column; justify-content: center; font-size: 40px; gap: 4px; }
  .src { font-size: 46px; }
  .rinfo .vline { height: 1px; width: 100%; align-self: auto; margin: 14px 0; transform: none; }
  .rating { font-size: 76px; color: #fde047; line-height: .9; }
</style>
