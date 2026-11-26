<script>
  let { children, width = 800, height = 500, fit="width", class: klass="" } = $props();

  let cw = $state(width);
  let ch = $state(height);

  let contain = $derived(fit === "contain");
  // contain: fit inside the box on both axes, centered. width: legacy behavior.
  let scale = $derived(contain ? Math.min(cw / width, ch / height) : cw / width);
  let offsetX = $derived(contain ? (cw - width * scale) / 2 : 0);
  let offsetY = $derived(contain ? (ch - height * scale) / 2 : 0);
</script>

<div
  class="relative overflow-hidden {contain ? 'w-full h-full' : ''} {klass}"
  style:aspect-ratio={contain ? null : `${width} / ${height}`}
  bind:clientWidth={cw}
  bind:clientHeight={ch}
>
  <div
    class="absolute top-0 left-0 origin-top-left"
    style:width="{width}px"
    style:height="{height}px"
    style:transform="translate({offsetX}px, {offsetY}px) scale({scale})"
  >
    {@render children()}
  </div>
</div>