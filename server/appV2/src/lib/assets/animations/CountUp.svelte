<script>
  // Counts from `from` to `to` with an ease-out. Renders only the number.
  let { from = 0, to, duration = 1500, delay = 0 } = $props();

  let current = $state(null);
  const shown = $derived(current ?? to);

  $effect(() => {
    const start = from, end = to, dur = duration;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now() + delay;
    current = start;
    let raf;
    const tick = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      current = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      current = null;
    };
  });
</script>

{shown}
