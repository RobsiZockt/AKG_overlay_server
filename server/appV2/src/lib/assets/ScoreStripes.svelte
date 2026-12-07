<script>
  let { score = 0, max = 3, color = '#00a2d9', side = 'left' } = $props();

  let wins = $derived(Math.min(Math.max(Number(score) || 0, 0), max));
  let left = $derived(side === 'left');
</script>

<div class="relative overflow-hidden self-stretch flex items-stretch gap-[6px] px-8 py-2 {left ? 'flex-row' : 'flex-row-reverse'}">
  <!-- background: same skew as the stripes, only the outer edge is slanted -->
  <div
    class="absolute inset-y-0 bg-[#000000ee] {left
      ? '-left-10 right-0 origin-top-right -skew-x-[24deg]'
      : '-right-10 left-0 origin-top-left skew-x-[24deg]'}"
  ></div>

  {#each Array(max) as _, i}
    <div
      class="relative w-[12px] transition-colors duration-300 {left ? '-skew-x-[24deg]' : 'skew-x-[24deg]'}"
      style="background-color: {i < wins ? color : '#242930'}"
    ></div>
  {/each}
</div>