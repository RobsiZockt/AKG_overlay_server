<script>

  import { matchupData } from '$lib/stores/matchupData';
  import { playedMaps } from '$lib/stores/playedMapsUpdate';
  import { onMount } from 'svelte';

  let mappool ={};
  // Mock data, replace with the API response / $playedMaps later

  async function get_mappool() {
    try {
      const res = await fetch(`/api/mappool`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      pool = await res.json();
    } catch (err) {
      console.warn(err);
    }
  }
  const mockPool = {
    control:    [{ name: 'Busan', path: '' }, { name: 'Ilios', path: '' }, { name: 'Lijiang Tower', path: '' }, { name: 'Nepal', path: '' }, { name: 'Oasis', path: '' }],
    push:       [{ name: 'Colosseo', path: '' }, { name: 'Esperança', path: '' }, { name: 'New Queen Street', path: '' }, { name: 'Runasapi', path: '' }],
    escort:     [{ name: 'Circuit Royal', path: '' }, { name: 'Dorado', path: '' }, { name: 'Havana', path: '' }, { name: 'Junkertown', path: '' }, { name: 'Rialto', path: '' }],
    hybrid:     [{ name: 'Blizzard World', path: '' }, { name: 'Eichenwalde', path: '' }, { name: 'Hollywood', path: '' }, { name: "King's Row", path: '' }, { name: 'Midtown', path: '' }],
    flashpoint: [{ name: 'Aatlis', path: '' }, { name: 'New Junk City', path: '' }, { name: 'Suravasa', path: '' }]
  };


  const mockPlayed = [
    { name: 'Lijiang Tower', picked_by: 1 },
    { name: 'Dorado', picked_by: 2 },
    { name: 'Hollywood', picked_by: 0 }
  ];

  let { pool={}, played = $playedMaps } = $props();

  // 0 = system, 1 = team 1, 2 = team 2
  const PICKERS = {
    0: { label: 'System', color: '#6b7280' },
    1: { label: 'Team 1', color: '#00a2d9' },
    2: { label: 'Team 2', color: '#ca4b5d' }
  };

  const norm = (s) => String(s ?? '').trim().toLowerCase();

  // name -> picked_by
  let pickedMap = $derived(
  new Map(
    Object.values(played ?? {})
      .filter((m) => m?.name)                       // skips empty entries like "2": {}
      .map((m) => [norm(m.name), Number(m.picked_by)])
  )
);

  // true as soon as any map of the pool shows up in played
  let anyPicked = $derived(
    Object.values(pool).some((maps) =>
      Object.values(maps).some((m) => pickedMap.has(norm(m.name)))
    )
  );

  let entries = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value, mapKey: key }))
      .sort(
        (a, b) =>
          (a.id - b.id) ||
          a.mapKey.localeCompare(b.mapKey, undefined, { numeric: true })
      )
  );


  onMount(()=>{get_mappool();})
</script>

{#snippet card(map, categoryPicked)}
  {@const pick = pickedMap.get(norm(map.name))}
  {@const picker = PICKERS[pick] ?? PICKERS[0]}
  {@const dim = categoryPicked && pick === undefined}

  <div
    class="relative overflow-hidden bg-slate-800 transition-[filter,opacity] duration-500
           {dim ? 'grayscale opacity-40' : ''}"
  >
    {#if map.path}
      <img src={map.path} alt="" class="absolute inset-0 size-full object-cover" />
    {:else}
      <div class="absolute inset-0 bg-linear-to-br from-slate-600 to-slate-900"></div>
    {/if}
    <div class="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent"></div>

    {#if pick !== undefined}
      <div class="absolute inset-y-0 left-0 w-[8px]" style="background-color: {picker.color}"></div>
      <div class="absolute top-3 right-4 px-5 py-1 -skew-x-[24deg] shadow-lg" style="background-color: {picker.color}">
        <p class="skew-x-[24deg] translate-y-[0.08em] font-[teko] uppercase tracking-wide text-[30px] leading-[1.1] text-white">
          {picker.label}
        </p>
      </div>
    {/if}

    <p class="absolute inset-x-0 bottom-0 px-5 pb-3 truncate translate-y-[0.05em] font-[teko] uppercase tracking-wide text-[44px] leading-[1.1] text-white drop-shadow-[0_3px_3px_rgba(0,0,0,0.8)]">
      {map.name}
    </p>
  </div>
{/snippet}

<div class="h-[900px] w-[2000px] grid grid-cols-5 gap-x-4 p-6 bg-transparent">
  {#each Object.entries(pool) as [type, maps] (type)}
  {@const categoryPicked = Object.values(maps).some((m) => pickedMap.has(norm(m.name)))}
    <section class="min-w-0 grid grid-rows-[64px_repeat(5,minmax(0,1fr))] gap-y-3">
      <!-- Category header: slanted plate, wider at the bottom like the break header -->
      <div
        class="flex items-center justify-center bg-[#000000ee] shadow-[inset_0_4px_0_0_#ffffff33]"
        style="clip-path: polygon(29px 0, calc(100% - 29px) 0, 100% 100%, 0 100%);"
      >
        <p class="translate-y-[0.1em] font-[teko] uppercase tracking-widest text-[44px] leading-none text-white">
          {type}
        </p>
      </div>

      {#each Object.values(maps) as map (map.name)}
        {@render card(map, categoryPicked)}
      {/each}
    </section>
  {/each}
</div>