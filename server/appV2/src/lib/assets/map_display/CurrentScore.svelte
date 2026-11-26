<script>
  let { blue = 0, red = 0 } = $props();
</script>

{#snippet plate(value, color)}
  <div class="w-[150px] h-[170px] flex items-center justify-center shadow-xl -skew-x-[24deg]" style="background-color: {color}">
    <span class="skew-x-[24deg] translate-y-[0.1em] font-[teko] text-[150px] leading-none text-white">{value}</span>
  </div>
{/snippet}

{#if blue!=0 || red !=0}
<div class="absolute left-1/2 top-1/5 z-10 -translate-x-1/2 h-[256px] flex items-center gap-4">
  {@render plate(blue, '#00a2d9')}
  {@render plate(red, '#ca4b5d')}
</div>
{/if}