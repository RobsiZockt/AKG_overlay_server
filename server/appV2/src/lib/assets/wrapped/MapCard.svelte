<script>
  import Panel from './Panel.svelte';
  let { map } = $props();
  const pct = $derived(map.w + map.l ? Math.round((map.w / (map.w + map.l)) * 100) : 0);
</script>

<Panel tag={map.kind} color={map.color} class="map">
    <div class="shot" class:has-img={map.url}>
    {#if map.url}
      <img src={map.url} alt={map.name} />
    {:else}
      <span class="tk">{map.type}</span>
    {/if}
  </div>
  <div class="minfo">
    <span class="tk mname">{map.name}</span>
    <div class="meta">
      <span class="tk dim">{map.type}</span>
      <i class="vline"></i>
      <span class="tk">{map.w}–{map.l}</span>
      <i class="vline"></i>
      <span class="tk accent">{pct}%</span>
    </div>
  </div>
</Panel>

<style>
  :global(.panel.map) { display: flex; flex-direction: column; padding: 0; }
  .shot {
    flex: 1; margin-top: 6px; position: relative; display: grid; place-items: center;
    background:
      repeating-linear-gradient(-66deg, rgba(255,255,255,.05) 0 14px, transparent 14px 28px),
      linear-gradient(160deg, color-mix(in srgb, var(--e) 40%, #111), #111);
    font-size: 100px; color: rgba(255,255,255,.18);
  }
  .shot img {
    position: absolute; inset: 0;
    width: 100%; height: 100%;
    object-fit: cover;
  }
  .minfo { padding: 22px 32px 28px; }
  .mname { font-size: 68px; font-weight: 600; line-height: 1; }
  .meta { display: flex; align-items: center; gap: 18px; font-size: 38px; margin-top: 10px; height: 38px; }
  .meta .vline { height: 100%; }
</style>
