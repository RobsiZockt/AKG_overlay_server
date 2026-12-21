<script>
 import PlayerBar from "$lib/assets/PlayerBar.svelte";
 import PlayerBarMini from "$lib/assets/PlayerBarMini.svelte";
  import { playerData } from "$lib/stores/playersData";
  import { matchupData } from "$lib/stores/matchupData";
  import VSHeader from "$lib/assets/VSHeader.svelte";

  let bluePlayers = $derived(
    ($playerData?.blue ?? []).map(item => ({ ...item, key: `${item.id}` }))
  );
  let redPlayers = $derived(
    ($playerData?.red ?? []).map(item => ({ ...item, key: `${item.id}` }))
  );
  let blueStarters = $derived(bluePlayers.filter((p) => p.id <= 5));
  let blueSubs     = $derived(bluePlayers.filter((p) => p.id > 5));
  let redStarters  = $derived(redPlayers.filter((p) => p.id <= 5));
  let redSubs      = $derived(redPlayers.filter((p) => p.id > 5));
</script>

<div class="h-[1171px] w-[2560px] grid grid-rows-[120px_1fr] bg-transparent">

  <header class="flex items-center justify-center h-[120px] overflow-hidden">
  <VSHeader matchData={$matchupData}></VSHeader>
  </header>

  <main class="grid grid-cols-[minmax(0,1fr)_200px_minmax(0,1fr)] gap-x-12 px-16 py-8 min-h-0">
    <section class="grid grid-rows-[repeat(5,minmax(0,1fr))_176px] gap-y-4 min-h-0 min-w-0">
      {#each blueStarters as p (p.key)}
        <PlayerBar team="blue" name={p.name} main={p.main} extra={p.extra} role={p.role} slot={p.id} />
      {/each}
      <!-- rtl so blue fills from the center side; the mini bar resets to ltr -->
      <div class="grid grid-cols-3 grid-rows-2 gap-3 pr-4 [direction:rtl]">
        {#each blueSubs as p (p.key)}
          <PlayerBarMini team="blue" name={p.name} main={p.main} role={p.role} />
        {/each}
      </div>
    </section>

    <div class="flex items-center justify-center pb-[180px]">
      <span class="font-[teko] text-[120px] leading-none text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">VS</span>
    </div>

  <section class="grid grid-rows-[repeat(5,minmax(0,1fr))_176px] gap-y-4 min-h-0 min-w-0">
      {#each redStarters as p (p.key)}
        <PlayerBar team="red" name={p.name} main={p.main} extra={p.extra} role={p.role} slot={p.id} />
      {/each}
      <div class="grid grid-cols-3 grid-rows-2 gap-3 pl-4">
        {#each redSubs as p (p.key)}
          <PlayerBarMini team="red" name={p.name} main={p.main} role={p.role} />
        {/each}
      </div>
    </section>
  </main>
</div>