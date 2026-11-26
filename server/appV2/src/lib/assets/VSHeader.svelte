<script>
  let { matchData, max = 3 } = $props();

  const BLUE = '#00a2d9';
  const RED  = '#ca4b5d';
  const OFF  = '#4b5563';

  const wins = (s) => Math.min(Math.max(Number(s) || 0, 0), max);
</script>

{#snippet stripes(score, color, left)}
  <div class="flex items-stretch gap-3 h-[64px] {left ? 'flex-row' : 'flex-row-reverse'}">
    {#each Array(max) as _, i}
      <div
        class="w-[22px] transition-colors duration-300 {left ? '-skew-x-[24deg]' : 'skew-x-[24deg]'}"
        style="background-color: {i < wins(score) ? color : OFF}"
      ></div>
    {/each}
  </div>
{/snippet}

<div class="drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
  <div
    class="h-[128px] w-[2000px] grid grid-rows-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] bg-[#000000ee]"
    style="clip-path: polygon(57px 0, calc(100% - 57px) 0, 100% 100%, 0 100%);"
  >
    <!-- Blue -->
    <div class="self-stretch min-w-0 flex items-center gap-8 pl-16 pr-10
                shadow-[inset_0_6px_0_0_#00a2d9] bg-linear-to-r from-[#00a2d9]/35 to-transparent">
      <img src={matchData.blue_logo} alt="" class="size-[96px] shrink-0 object-contain" />
      <span class="flex-1 translate-y-[0.075em] min-w-0 truncate text-right font-[teko] uppercase tracking-wide text-[88px] leading-[1.1] text-white">
        {matchData.blue}
      </span>
    </div>

    <!-- Score -->
    <div class="self-center flex items-center gap-12 px-10">
      {@render stripes(matchData.blue_score, BLUE, true)}
      {@render stripes(matchData.red_score, RED, false)}
    </div>

    <!-- Red -->
    <div class="self-stretch min-w-0 flex items-center gap-8 pl-10 pr-16
                shadow-[inset_0_6px_0_0_#ca4b5d] bg-linear-to-l from-[#ca4b5d]/35 to-transparent">
      <span class="flex-1 translate-y-[0.075em] min-w-0 truncate text-left font-[teko] uppercase tracking-wide text-[88px] leading-[1.1] text-white">
        {matchData.red}
      </span>
      <img src={matchData.red_logo} alt="" class="size-[96px] shrink-0 object-contain" />
    </div>
  </div>
</div>