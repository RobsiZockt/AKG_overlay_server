<script>
  let { blue_score, red_score, mode = 'lowered' } = $props();

  const BLUE = '#00a2d9';
  const RED  = '#ca4b5d';
  const OFF  = '#4b5563';

  let blue = $derived(Number(blue_score));
  let red  = $derived(Number(red_score));
  let pos  = $derived(mode === 'lowered' ? 'top-2/3' : '');

  let blueColor = $derived(red > blue ? OFF : BLUE);
  let redColor  = $derived(blue > red ? OFF : RED);
</script>

{#snippet plate(value, color, dim, left)}
  <div
    class="w-[80px] h-full flex items-center transition-colors duration-300 {left ? 'justify-end pr-3' : 'justify-start pl-3'}"
    style="background-color: {color}; clip-path: {left
      ? 'polygon(33px 0, 100% 0, 100% 100%, 0 100%)'
      : 'polygon(0 0, 100% 0, calc(100% - 33px) 100%, 0 100%)'};"
  >
    <span class="translate-y-[0.1em] font-[teko] text-7xl leading-none text-white {dim ? 'opacity-60' : ''}">
      {value}
    </span>
  </div>
{/snippet}

<div class="relative h-[74px] w-full flex items-center justify-center drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] {pos}">
  {@render plate(blue, blueColor, red > blue, true)}

  <div class="h-full w-[33px] flex items-center justify-center bg-[#000000ee]">
    <span class="translate-y-[0.1em] font-[teko] text-7xl leading-none text-white">:</span>
  </div>

  {@render plate(red, redColor, blue > red, false)}
</div>