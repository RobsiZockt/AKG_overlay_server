<script>
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import GroupedCheckDropdown from '$lib/assets/GroupedCheckDropdown.svelte';

  // display order of the map types; edit this list to reorder
  const TYPE_ORDER = ['control', 'escort', 'hybrid', 'push', 'flashpoint', 'clash'];

  let allMaps = $state({});
  let pool = $state({});
  let loaded = $state(false);
  let error = $state(null);
  const pending = new SvelteSet(); // ids with a request in flight

  const rank = (type) => {
    const i = TYPE_ORDER.indexOf(String(type).toLowerCase());
    return i === -1 ? TYPE_ORDER.length : i; // unknown types go to the end
  };

  const poolIds = $derived(
    new Set(Object.values(pool).flat().map((m) => Number(m.id)))
  );

  // shape expected by GroupedCheckDropdown: [{ key, label, items: [{ id, label }] }]
  const groups = $derived.by(() => {
    const byType = {};
    for (const [id, m] of Object.entries(allMaps)) {
      (byType[m.type] ??= []).push({ id: Number(id), label: m.name });
    }
    return Object.entries(byType)
      .sort(([a], [b]) => rank(a) - rank(b))
      .map(([type, items]) => ({ key: type, label: type, items }));
  });

  async function getJson(url) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.json();
  }

  async function toggle(id, checked) {
    id = Number(id);
    if (pending.has(id)) return;
    const action = checked ? 'add' : 'remove';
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

      if (checked) {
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
</script>

<GroupedCheckDropdown
  label="Map Pool"
  {groups}
  selected={poolIds}
  {pending}
  {loaded}
  {error}
  ontoggle={toggle}
/>