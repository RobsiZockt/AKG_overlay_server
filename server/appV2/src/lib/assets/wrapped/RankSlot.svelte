<script>
  import Panel from './Panel.svelte';
  let { slot = null } = $props();
</script>

<Panel class={slot ? 'slot' : 'slot empty'} color={slot ? null : '#4b5563'}>
  <span class="tk dim small">{slot?.source ?? 'Open slot'}</span>
  <span class="tk num">{slot ? `#${slot.rank}` : '–'}</span>
</Panel>

<style>
  :global(.panel.slot) { height: 190px; display: flex; flex-direction: column; justify-content: space-between; padding: 26px 28px 22px; }
  :global(.panel.slot.empty) { background: repeating-linear-gradient(-66deg, rgba(255,255,255,.04) 0 10px, transparent 10px 20px), #000000aa; color: #6b7280; }
  .num { font-size: 104px; font-weight: 600; line-height: .8; }
</style>
