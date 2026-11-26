<script>
    let { list=[], nulltext="", value = $bindable(0), width=100, height=50, mode="default", fluid=false } = $props();
</script>


<select bind:value
    class="flex p-3 text-zinc-300 text-base {fluid ? 'flex-1 min-w-0' : 'shrink-0'}"
    style={fluid ? `height: ${height}px;` : `width: ${width}px; height: ${height}px;`}>
  <option value={0} disabled>{nulltext}</option>

  {#each list as item,i}


    {#if mode == "alt"}
      <option value={i+1}>
        {item}
      </option>
    {:else}
      {#if typeof(item)=="string"}
          <option value={parseInt(item)}>
          {item}
          </option>
      {:else}
          <option value={item.id}>
          {item.name}
          </option>
      {/if}
    {/if}
  {/each}
</select>