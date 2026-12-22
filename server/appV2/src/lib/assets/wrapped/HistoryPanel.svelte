<script>
  import Panel from './Panel.svelte';
  import HistoryChart from './HistoryChart.svelte';
  let { history } = $props();
</script>

<Panel tag="{history.source} history" class="history">
  <HistoryChart label="Rating" data={history.rating} minSpan={100} floor={0} />
  <HistoryChart label="Place" data={history.rank} minSpan={4} floor={1} prefix="#" invert />
</Panel>

<style>
  :global(.panel.history) { display: flex; gap: 32px; height: 290px; padding: 74px 32px 16px; flex: none; }
</style>
