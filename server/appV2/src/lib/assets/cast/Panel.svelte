<script>
  let {
    color = "#9ca3af",
    angle = 66,          // stripe angle in deg (mirror with 114)
    stripeWidth = 2,     // px, line thickness
    stripeGap = 1000,      // px, empty space between lines  <-- test this
    stripeOpacity = 0.04,
    washPct = 20,        // top color wash strength (%)
    glowPct = 15,        // bottom glow strength (%)
    children
  } = $props();

  const mix = (pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
</script>

<div
  class="h-full w-full p-[2px]"
  style="background: linear-gradient(to bottom, {color}, {mix(20)} 60%, rgba(255,255,255,0.12));"
>
  <div class="relative h-full w-full overflow-hidden bg-[#0d0f11]">
    <div
      class="absolute inset-0"
      style="background:
        linear-gradient(to bottom, {mix(washPct)}, transparent 65%),
        radial-gradient(ellipse 90% 50% at 50% 100%, {mix(glowPct)}, transparent 75%);"
    ></div>

    <div class="relative z-10 flex h-full w-full">
      {@render children?.()}
    </div>
  </div>
</div>