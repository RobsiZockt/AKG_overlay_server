<script>
  let { list = [], nulltext = "", value = $bindable(0), width = 100, height = 50, mode = "default", fluid = false } = $props();

  const uid = $props.id(); // needs Svelte >= 5.20, used for aria ids

  let open = $state(false);
  let root = $state(null);
  let activeIndex = $state(-1); // keyboard/hover highlight inside the panel

  // Same value/label mapping as the original <option>s
  const options = $derived(
    list.map((item, i) => {
      if (mode == "alt") return { value: i + 1, label: item };
      if (typeof item == "string") return { value: parseInt(item), label: item };
      return { value: item.id, label: item.name };
    })
  );

  const selectedIndex = $derived(options.findIndex((o) => o.value === value));
  const selected = $derived(options[selectedIndex]);

  function openPanel() {
    activeIndex = selectedIndex >= 0 ? selectedIndex : 0;
    open = true;
  }

  function choose(v) {
    value = v;
    open = false;
  }

  function move(delta) {
    if (!options.length) return;
    activeIndex = Math.min(options.length - 1, Math.max(0, activeIndex + delta));
  }

  // --- Typeahead -----------------------------------------------------------
  let buffer = '';
  let bufferTimer;

  function typeahead(ch) {
    buffer += ch.toLowerCase();
    clearTimeout(bufferTimer);
    bufferTimer = setTimeout(() => (buffer = ''), 700);

    const labels = options.map((o) => String(o.label).toLowerCase());
    const base = open ? activeIndex : selectedIndex;
    const repeated = [...buffer].every((c) => c === buffer[0]);
    let idx = -1;

    if (repeated) {
      // "a", "aa", "aaa" ... cycles through entries starting with "a"
      for (let n = 1; n <= labels.length; n++) {
        const j = (base + n + labels.length) % labels.length;
        if (labels[j].startsWith(buffer[0])) { idx = j; break; }
      }
    } else {
      idx = labels.findIndex((l) => l.startsWith(buffer));
      if (idx === -1) idx = labels.findIndex((l) => l.includes(buffer)); // closest fallback
    }

    if (idx === -1) return;
    activeIndex = idx;
    if (!open) value = options[idx].value; // closed: behaves like a native select
  }

  // --- Keyboard ------------------------------------------------------------
  function onKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        open ? move(1) : openPanel();
        return;
      case 'ArrowUp':
        e.preventDefault();
        open ? move(-1) : openPanel();
        return;
      case 'Home':
        if (open) { e.preventDefault(); activeIndex = 0; }
        return;
      case 'End':
        if (open) { e.preventDefault(); activeIndex = options.length - 1; }
        return;
      case 'Enter':
        e.preventDefault();
        if (open && activeIndex >= 0) choose(options[activeIndex].value);
        else openPanel();
        return;
      case ' ':
        if (buffer) break; // space is part of a search like "king row"
        e.preventDefault();
        if (open && activeIndex >= 0) choose(options[activeIndex].value);
        else openPanel();
        return;
      case 'Tab':
        open = false; // let focus move on normally
        return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      typeahead(e.key);
    }
  }

  // Keep the highlighted row visible while navigating
  $effect(() => {
    if (open && activeIndex >= 0) {
      document.getElementById(`${uid}-opt-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
    }
  });

  function onWindowClick(e) {
    if (open && root && !root.contains(e.target)) open = false;
  }
</script>

<svelte:window
  onclick={onWindowClick}
  onkeydown={(e) => e.key === 'Escape' && (open = false)}
/>

<div
  class="relative font-mono {fluid ? 'flex-1 min-w-0' : 'shrink-0'}"
  style={fluid ? `height: ${height}px;` : `width: ${width}px; height: ${height}px;`}
  bind:this={root}
>
  <!-- Trigger -->
  <button
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls="{uid}-list"
    aria-activedescendant={open && activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined}
    onclick={() => (open ? (open = false) : openPanel())}
    onkeydown={onKeydown}
    class="w-full h-full flex items-center justify-between gap-2 px-4
           text-sm uppercase tracking-widest
           bg-white/10 border border-white/25 hover:bg-white/15 cursor-pointer
           focus-visible:outline focus-visible:outline-1 focus-visible:outline-yellow-300
           drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]
           {selected ? 'text-yellow-300' : 'text-gray-400'}"
  >
    <span class="truncate">{selected ? selected.label : nulltext}</span>
    <span class="shrink-0 transition-transform {open ? 'rotate-180' : ''}">▾</span>
  </button>

  <!-- Panel -->
  {#if open}
    <div
      id="{uid}-list"
      role="listbox"
      class="absolute z-20 left-0 right-0 mt-1 max-h-80 overflow-y-auto
             bg-[#1e1e1e] border border-white/25 shadow-xl"
    >
      <!-- Disabled placeholder (value 0), not navigable, like the native disabled option -->
      {#if nulltext}
        <div
          role="option"
          aria-selected={value === 0}
          aria-disabled="true"
          class="w-full flex items-center px-4 h-10 text-base text-gray-500 italic
                 border-b border-b-white/10 cursor-not-allowed"
        >
          <span class="truncate">{nulltext}</span>
        </div>
      {/if}

      {#each options as opt, i (i)}
        {@const isSel = opt.value === value}
        <!-- mousedown preventDefault keeps focus on the trigger so keys keep working -->
        <div
          id="{uid}-opt-{i}"
          role="option"
          tabindex="-1"
          aria-selected={isSel}
          onmousedown={(e) => e.preventDefault()}
          onmousemove={() => (activeIndex = i)}
          onclick={() => choose(opt.value)}
          onkeydown={null}
          class="w-full flex items-center gap-3 px-4 h-10 text-left text-base cursor-pointer
                 border-b border-b-white/10
                 {isSel
                   ? 'bg-white/10 text-gray-100 shadow-[inset_3px_0_0_0_#fde047]'
                   : 'text-gray-400'}
                 {!isSel && i === activeIndex ? 'bg-white/5' : ''}
                 {isSel && i === activeIndex ? 'bg-white/15' : ''}"
        >
          <span class="truncate">{opt.label}</span>
        </div>
      {/each}
    </div>
  {/if}
</div>