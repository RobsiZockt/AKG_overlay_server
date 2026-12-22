<script>
  import Panel from './Panel.svelte';
  import WinRateBar from './WinRateBar.svelte';
  let { record } = $props();
</script>

<section>
  <div class="two">
    <Panel tag="Maps played" class="stat">
      <span class="tk bignum sm">{record.played}</span>
    </Panel>
    <Panel tag="Map record" class="stat">
      <span class="tk bignum sm">
        <b class="w">{record.wins}</b><b class="sep">–</b><b class="l">{record.losses}</b>
      </span>
      <span class="tk dim small wl">W / L</span>
    </Panel>
  </div>
  <WinRateBar wins={record.wins} losses={record.losses} />
</section>

<style>
  section { display: flex; flex-direction: column; gap: 24px; flex: none; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  :global(.panel.stat) { height: 230px; padding-top: 74px; display: flex; align-items: center; gap: 24px; }
  .bignum.sm { font-size: 150px; }
  .w { color: var(--c); font-weight: 600; }
  .l { color: #6b7280; font-weight: 600; }
  .sep { color: #4b5563; margin: 0 .08em; font-weight: 500; }
  .wl { margin-top: 70px; }
</style>
