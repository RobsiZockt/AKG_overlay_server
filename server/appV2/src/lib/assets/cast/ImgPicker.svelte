<script>
  import Fuse from "fuse.js";

  let {
    items = [],            // [{ id, name, path }]
    selectedItem = {},
    target = "",
    mode = "",
    team = "",
    title = "",
    color = "blue"
  } = $props();

  // Full class names so Tailwind can detect them at build time
  const ringColors = {
    blue: "ring-4 ring-blue-500",
    red: "ring-4 ring-red-500",
    green: "ring-4 ring-green-500",
    yellow: "ring-4 ring-yellow-500",
    purple: "ring-4 ring-purple-500"
  };

  let query = $state("");
  let selectedId = $state(null);

  let select = $derived(ringColors[color] ?? ringColors.blue);
  let minSize = $derived(mode === "ban" ? "80px" : "170px");

  // Mark the currently selected item
  $effect(() => {
    let name;
    if (mode === "mappick") {
      name = selectedItem?.name;
    } else if (mode === "ban") {
      if (team === "1") name = selectedItem?.ban_blue_name;
      else if (team === "2") name = selectedItem?.ban_red_name;
    } else {
      return;
    }
    selectedId = name ? (items.find((i) => i.name === name)?.id ?? null) : null;
  });

  // Fuse search
  let fuse = $derived(
    items?.length ? new Fuse(items, { keys: ["name"], threshold: 0.4 }) : null
  );

  let filteredItems = $derived(
    query.trim() === "" || !fuse ? items : fuse.search(query).map((r) => r.item)
  );

  // Updates played maps
  async function update(id, data) {
    try {
      const response = await fetch(`/api/api/played_maps/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Network response was not ok");
      await response.json();
    } catch (error) {
      console.error("Error updating JSON:", error);
    }
  }

  function selectItem(item) {
    selectedId = item.id;
    let payload = {};
    if (mode === "ban") {
      payload = { [target]: `team: ${team} hero: ${item.id}` };
    } else if (mode === "mappick") {
      payload = { [target]: item.id };
    }
    update(selectedItem.id, payload);
  }
</script>

<div class="flex flex-col w-full h-full">
  <input
    class="search"
    placeholder="Search..."
    bind:value={query}
  />

  <div class="flex-1 overflow-y-scroll">
    <div class="grid" style={`--min-col-size:${minSize}`}>
      {#each filteredItems as item (item.id)}
        <button
          type="button"
          onclick={() => selectItem(item)}
          class="card block w-full text-left cursor-pointer bg-transparent border-0 p-1 m-0 focus:outline-none"
        >
          <img
            src={item.path}
            alt={item.name}
            class="{item.id === selectedId ? select : ''} w-full h-auto object-cover rounded shadow"
          />
          <div class="text-xl p-1 text-center text-white">{item.name}</div>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .search {
    width: 100%;
    padding: 0.75rem;
    margin-bottom: 1rem;
    font-size: 1rem;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(var(--min-col-size), 5fr));
    gap: 1rem;
  }

  .card {
    cursor: pointer;
    transform-origin: left;
    border: 2px solid transparent;
    border-radius: 8px;
    overflow: hidden;
  }

  img {
    width: 100%;
    display: block;
  }

  button {
    margin-bottom: 1rem;
  }
</style>