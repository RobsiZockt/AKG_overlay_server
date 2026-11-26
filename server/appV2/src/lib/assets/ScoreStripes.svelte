<script>
  let { score = 0, max = 3, color = '#00a2d9', side = 'left' } = $props();

  let wins = $derived(Math.min(Math.max(Number(score) || 0, 0), max));
  let left = $derived(side === 'left');
</script>

<div
  class="self-stretch flex items-stretch gap-[6px] px-6 py-2 {left ? 'flex-row' : 'flex-row-reverse'}"
  style="background-color: #000000ee; clip-path: {left
    ? 'polygon(0 0, 100% 0, calc(100% - 30px) 100%, 0 100%)'
    : 'polygon(0 0, 100% 0, 100% 100%, 30px 100%)'};"
>
  {#each Array(max) as _, i}
    <div
      class="w-[12px] transition-colors duration-300 {left ? '-skew-x-[24deg]' : 'skew-x-[24deg]'}"
      style="background-color: {i < wins ? color : '#242930'}"
    ></div>
  {/each}
</div>