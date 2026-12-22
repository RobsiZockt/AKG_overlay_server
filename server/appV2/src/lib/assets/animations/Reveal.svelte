<script>
  // Wipes its content in from left to right.
  let { duration = 1500, children } = $props();
</script>

<div class="reveal" style="--d:{duration}ms">
  {@render children()}
</div>

<style>
  .reveal { animation: wipe var(--d) cubic-bezier(.33, 1, .68, 1) both; }
  @keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
  @media (prefers-reduced-motion: reduce) { .reveal { animation: none; } }
</style>
