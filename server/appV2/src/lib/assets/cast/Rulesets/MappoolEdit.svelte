<script>
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';

  let allMaps = $state({});
  let pool = $state({});
  let loaded = $state(false);
  let error = $state(null);
  let open = $state(false);
  let root = $state(null);
  const pending = new SvelteSet(); // ids with a request in flight

  const poolIds = $derived(
    new Set(Object.values(pool).flat().map((m) => Number(m.id)))
  );

  const grouped = $derived.by(() => {
    const out = {};
    for (const [id, m] of Object.entries(allMaps)) {
      (out[m.type] ??= []).push({ ...m, id: Number(id) });
    }
    return out;
  });

  async function getJson(url) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.json();
  }

  async function send(action, id) {
    id = Number(id);
    if (pending.has(id)) return;
    pending.add(id);
    error = null;
    try {
      const res = await fetch(`/api/mappool/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ map_id: id })
      });
      const data = await res.json();
      if (data.status !== 'ok') throw new Error(data.message ?? 'Rejected');

      if (action === 'add') {
        const map = { ...allMaps[id], id };
        pool[map.type] = [...(pool[map.type] ?? []), map];
      } else {
        for (const type of Object.keys(pool)) {
          pool[type] = pool[type].filter((m) => Number(m.id) !== id);
        }
      }
    } catch (e) {
      error = e.message;
    } finally {
      pending.delete(id);
    }
  }

  onMount(async () => {
    try {
      [allMaps, pool] = await Promise.all([getJson('/api/maps'), getJson('/api/mappool')]);
      loaded = true;
    } catch (e) {
      error = e.message;
    }
  });

  function onWindowClick(e) {
    if (open && root && !root.contains(e.target)) open = false;
  }

    // display order of the map types; edit this list to reorder
  const TYPE_ORDER = ['control', 'escort', 'hybrid', 'push', 'flashpoint', 'clash'];

  const rank = (type) => {
    const i = TYPE_ORDER.indexOf(String(type).toLowerCase());
    return i === -1 ? TYPE_ORDER.length : i; // unknown types go to the end
  };

  // [type, maps][] sorted by TYPE_ORDER
  const groups = $derived(
    Object.entries(grouped).sort(([a], [b]) => rank(a) - rank(b))
  );
</script>

<svelte:window
  onclick={onWindowClick}
  onkeydown={(e) => e.key === 'Escape' && (open = false)}
/>

<div class="relative w-full max-w-sm font-mono" bind:this={root}>

  <!-- Trigger -->
  <button
    type="button"
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
    class="w-full flex items-center justify-between h-10 px-4
           text-sm uppercase tracking-widest text-yellow-300
           bg-white/10 border border-white/25 hover:bg-white/15 cursor-pointer
           drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]"
  >
    <span>Map Pool</span>
    <span class="flex items-center gap-3">
      {#if loaded}<span class="text-gray-200">{poolIds.size}</span>{/if}
      <span class="transition-transform {open ? 'rotate-180' : ''}">▾</span>
    </span>
  </button>

  <!-- Panel -->
  {#if open}
    <div
      role="menu"
      class="absolute z-20 left-0 right-0 mt-1 max-h-80 overflow-y-auto
             bg-[#1e1e1e] border border-white/25 shadow-xl"
    >
      {#if error}
        <p class="px-4 py-2 text-sm text-red-400 border-b border-b-white/10">{error}</p>
      {/if}

      {#if !loaded}
        <p class="px-4 py-3 text-sm italic text-gray-500 animate-pulse">awaiting data...</p>
      {:else}
        {#each groups as [type, maps] (type)}
          <!-- Type header -->
          <div class="sticky top-0 z-10 flex items-center justify-between px-4 h-8
                      bg-[#2b2b2b] border-y border-y-white/25
                      text-xs uppercase tracking-widest text-yellow-300">
            <span>{type}</span>
            <span class="text-gray-400">
              {maps.filter((m) => poolIds.has(m.id)).length}/{maps.length}
            </span>
          </div>

          {#each maps as map (map.id)}
            {@const inPool = poolIds.has(map.id)}
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={inPool}
              disabled={pending.has(map.id)}
              onclick={() => send(inPool ? 'remove' : 'add', map.id)}
              class="w-full flex items-center gap-3 px-4 h-10 text-left text-base cursor-pointer
                     border-b border-b-white/10 disabled:opacity-50 disabled:cursor-wait
                     {inPool
                       ? 'bg-white/10 text-gray-100 shadow-[inset_3px_0_0_0_#fde047]'
                       : 'text-gray-400 hover:bg-white/5'}"
            >
              <span
                class="flex items-center justify-center w-5 h-5 border text-sm leading-none
                       {inPool ? 'border-yellow-300 text-yellow-300' : 'border-white/25 text-transparent'}"
              >✓</span>
              <span class="truncate">{map.name}</span>
            </button>
          {/each}
        {/each}
      {/if}
    </div>
  {/if}
</div>