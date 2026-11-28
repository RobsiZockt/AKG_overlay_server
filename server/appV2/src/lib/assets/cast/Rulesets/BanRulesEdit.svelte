<script>
  import { SvelteSet } from 'svelte/reactivity';
  import { stream_config_static } from '$lib/stores/stream_config';
  import GroupedCheckDropdown from '$lib/assets/GroupedCheckDropdown.svelte';

  // Local optimistic values after a successful toggle: { [id]: boolean }
  let overrides = $state({});
  let error = $state(null);
  const pending = new SvelteSet();

  const bans = $derived($stream_config_static?.ruleset?.bans ?? null);
  const loaded = $derived(bans != null);

  // [{ id: 0, key: 'allowed', label: 'allowed', value: true }, ...]
  // id = position of the key in the bans object (allowed = 0, one_type_per_round = 1, ...)
  const rules = $derived(
    Object.entries(bans ?? {}).map(([key, value], id) => ({
      id,
      key,
      label: key.replaceAll('_', ' '),
      value: overrides[id] ?? Boolean(value)
    }))
  );

  // Fresh config from the stream -> drop local overrides, the config is the truth again
  $effect(() => {
    bans;
    overrides = {};
  });

  const selected = $derived(new Set(rules.filter((r) => r.value).map((r) => r.id)));

  const groups = $derived([
    {
      key: 'bans',
      label: 'Ban rules',
      items: rules.map(({ id, label }) => ({ id, label }))
    }
  ]);

  async function toggle(id, checked) {
    id = Number(id);
    if (pending.has(id)) return;
    pending.add(id);
    error = null;
    try {
      const res = await fetch('/api/rs/banrules/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status !== 'ok') throw new Error(data.message ?? 'Rejected');
      overrides[id] = checked;
    } catch (e) {
      error = e.message;
    } finally {
      pending.delete(id);
    }
  }
</script>

<GroupedCheckDropdown
  label="BanRules"
  {groups}
  {selected}
  {pending}
  {loaded}
  {error}
  ontoggle={toggle}
/>