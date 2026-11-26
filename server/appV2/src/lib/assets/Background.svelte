<script>
  let { Map_url } = $props();
</script>

<div class="absolute inset-0 z-0 overflow-hidden bg-[#0a0a0a]">
  {#if Map_url}
    <img src={Map_url} alt="" class="size-full object-cover" />
  {/if}
  <!-- darker at the bottom (footer) and top, vignette on the edges -->
  <div class="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/30"></div>
  <div
    class="absolute inset-0"
    style="background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)"
  ></div>
</div>