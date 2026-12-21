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

  const tt_lookup={
    "maps_won": "Maps won this season",
    "maps_lost": "Maps lost this season",
    "match_winrate": "Percentage of matchups won",
    "most_played": "Most played map this season",
    "best_map": "Map with the best Win/Loss ratio",
    "worst_map": "Map with the worst Win/Loss ratio",
    "longest_win_streak":"Longest consecutive win streak this season",
    "current_win_streak":"Current win streak",
    "reverse_sweeps":"Matchups won from 0 points while the enemy was on match point",
    "close_calls":"Matchups won by denying a revese sweep on the last map",
    "diff_to_stage_avg":"Rating compared to the average of the teams Regular Stage",
    "ideen_für_mehr_stats?":"dm:discord@robsizockt",
    "":""
  }
</script>

{#if data != null}
<div class="w-full grid grid-cols-4 bg-white/5
            border-x border-white/25 border-b border-b-white/10
            shadow-[inset_3px_0_0_0_#fde047]">
{#each data as item }
  <Detail head_txt={item.txt} value={item.value} tooltip={tt_lookup[item.txt||""]}></Detail>
{/each}
  {#each Array(filler) as _}
    <div class="border-l border-white/15 border-b border-b-white/10"></div>
  {/each}
</div>
{/if}
