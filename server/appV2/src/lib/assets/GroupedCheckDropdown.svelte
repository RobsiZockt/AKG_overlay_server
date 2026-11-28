<script>
  let {
    label,                 // trigger text
    groups = [],           // [{ key, label, items: [{ id, label }] }]
    selected = new Set(),  // ids that are checked
    pending = new Set(),   // ids with a request in flight (rows disabled)
    loaded = true,
    error = null,
    ontoggle               // (id, nextChecked) => void
  } = $props();

  let open = $state(false);
  let root = $state(null);

  function onWindowClick(e) {
    if (open && root && !root.contains(e.target)) open = false;
  }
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
    <span>{label}</span>
    <span class="flex items-center gap-3">
      {#if loaded}<span class="text-gray-200">{selected.size}</span>{/if}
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
        {#each groups as group (group.key)}
          <!-- Group header -->
          <div class="sticky top-0 z-10 flex items-center justify-between px-4 h-8
                      bg-[#2b2b2b] border-y border-y-white/25
                      text-xs uppercase tracking-widest text-yellow-300">
            <span>{group.label}</span>
            <span class="text-gray-400">
              {group.items.filter((i) => selected.has(i.id)).length}/{group.items.length}
            </span>
          </div>

          {#each group.items as item (item.id)}
            {@const checked = selected.has(item.id)}
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={checked}
              disabled={pending.has(item.id)}
              onclick={() => ontoggle?.(item.id, !checked)}
              class="w-full flex items-center gap-3 px-4 h-10 text-left text-base cursor-pointer
                     border-b border-b-white/10 disabled:opacity-50 disabled:cursor-wait
                     {checked
                       ? 'bg-white/10 text-gray-100 shadow-[inset_3px_0_0_0_#fde047]'
                       : 'text-gray-400 hover:bg-white/5'}"
            >
              <span
                class="flex items-center justify-center w-5 h-5 border text-sm leading-none
                       {checked ? 'border-yellow-300 text-yellow-300' : 'border-white/25 text-transparent'}"
              >✓</span>
              <span class="truncate">{item.label}</span>
            </button>
          {/each}
        {/each}
      {/if}
    </div>
  {/if}
</div>