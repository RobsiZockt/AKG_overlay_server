<script>
  let { tag = null, color = null, class: cls = '', children } = $props();
</script>

<div class="panel {cls}" style:--e={color}>
  {#if tag}<span class="tag"><span class="tk">{tag}</span></span>{/if}
  {@render children()}
</div>

<style>
  /* :global with one class, so parents can override via .panel.name */
  :global(.panel) {
    --e: var(--c);
    position: relative; box-sizing: border-box; padding: 40px 40px 32px;
    background: linear-gradient(180deg, color-mix(in srgb, var(--e) 35%, transparent), transparent 70%), #000000ee;
    box-shadow: inset 0 6px 0 0 var(--e);
    clip-path: polygon(
      26px 0,
      100% 0,
      100% calc(100% - 68px),
      calc(100% - 30px) 100%,
      0 100%,
      0 58px
    );
  }
  .tag {
    position: absolute; top: 6px; left: 0; height: 52px; padding: 0 30px 0 44px;
    background: var(--e); transform: skewX(-24deg); transform-origin: bottom left;
    display: flex; align-items: center; font-size: 34px;
  }
  .tag > .tk { transform: skewX(24deg) translateY(.1em); }
</style>
