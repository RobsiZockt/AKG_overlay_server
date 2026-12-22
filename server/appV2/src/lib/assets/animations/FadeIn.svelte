<script>
  let { delay = 0, duration = 700, children } = $props();
</script>
 
<div class="fade" style="animation-delay:{delay}ms; animation-duration:{duration}ms">
  {@render children()}
</div>
 
<style>
  .fade { animation-name: fade-in; animation-timing-function: ease-out; animation-fill-mode: both; }
  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .fade { animation: none; } }
</style>
 