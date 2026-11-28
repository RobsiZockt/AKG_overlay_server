<script>
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { stream_config_static } from '$lib/stores/stream_config';
  import GroupedCheckDropdown from '$lib/assets/GroupedCheckDropdown.svelte';

  const TYPE_ORDER = ['first to', 'best of']; // lowercase, rank() lowercases the type

  let modes = $state({});          // { [id]: { name, type } }
  let selectedId = $state(null);     // id of the active gamemode
  let loaded = $state(false);
  let error = $state(null);
  const pending = new SvelteSet();

  const selected = $derived(new Set(selectedId == null ? [] : [selectedId]));

  const rank = (type) => {
    const i = TYPE_ORDER.indexOf(String(type).toLowerCase());
    return i === -1 ? TYPE_ORDER.length : i;
  };

  // Resolve the config's gamemode string (e.g. "FT3") to an id.
  // Re-runs when the config or the list changes; toggle() sets selectedId
  // locally, so this doesn't fight it.
  $effect(() => {
    const { gamemode, max_score } = $stream_config_static?.ruleset ?? {};
    const entries = Object.entries(modes);
    const hit =
      entries.find(([, m]) => m.name === gamemode) ??
      entries.find(([id]) => Number(id) === max_score); // fallback
    selectedId = hit ? Number(hit[0]) : null;
  });

  const groups = $derived.by(() => {
    const byType = {};
    for (const [id, m] of Object.entries(modes)) {
      (byType[m.type] ??= []).push({ id: Number(id), label: m.name });
    }
    return Object.entries(byType)
      .sort(([a], [b]) => rank(a) - rank(b))
      .map(([type, items]) => ({ key: type, label: type, items }));
  });

  async function toggle(id, checked) {
    id = Number(id);
    if (!checked) return;                 // there's always exactly one mode
    if (pending.has(id) || id === selectedId) return;
    pending.add(id);
    error = null;
    try {
      const res = await fetch('/api/rs/gamemode/set', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id })
      });
      const data = await res.json();
      if (data.status !== 'ok') throw new Error(data.message ?? 'Rejected');
      selectedId = id;
    } catch (e) {
      error = e.message;
    } finally {
      pending.delete(id);
    }
  }

  onMount(async () => {
    try {
      const res = await fetch('/api/rs/gamemode');
      if (!res.ok) throw new Error(`/api/rs/gamemode: ${res.status}`);
      modes = await res.json();
      loaded = true;
    } catch (e) {
      error = e.message;
    }
  });
</script>

<GroupedCheckDropdown
  label="Gamemode"
  {groups}
  {selected}
  {pending}
  {loaded}
  {error}
  ontoggle={toggle}
/>