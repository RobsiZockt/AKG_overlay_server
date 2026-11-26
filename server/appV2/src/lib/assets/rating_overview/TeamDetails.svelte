<script>
  import { onMount } from "svelte";
  import Detail from "./Detail.svelte";
  let { teamid,season } = $props();
    let data = $state();
  
  const COLS = 4;

  async function getIDVData(id,season) {
    try {
      const res = await fetch(`/api/pred/IDV/${id}/${season}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      data = await res.json();
    } catch (err) {
      console.warn(err);
    }
  }
  $effect(()=>{
    getIDVData(teamid,season);
  })
  const filler = $derived((COLS-(data.length%COLS))%COLS);
</script>

{#if data != null}
<div class="w-full grid grid-cols-4 bg-white/5
            border-x border-white/25 border-b border-b-white/10
            shadow-[inset_3px_0_0_0_#fde047]">
{#each data as item }
  <Detail head_txt={item.txt} value={item.value}></Detail>
{/each}
  {#each Array(filler) as _}
    <div class="border-l border-white/15 border-b border-b-white/10"></div>
  {/each}
</div>
{/if}
