<script>
//@ts-nocheck
  import ImgPicker from "$lib/assets/cast/ImgPicker.svelte";
  import ScoreControl from "../ScoreControl.svelte";
  import { onMount } from "svelte";
  import { maps } from "$lib/stores/maps";
  import { heros } from "$lib/stores/heros";
  import { playedMaps } from '$lib/stores/playedMapsUpdate';
  import { matchupData } from "$lib/stores/matchupData";
  import EventLogger from "../EventLogger.svelte";
  import Scaled from "$lib/assets/wrapper/Scaled.svelte";
  import BanBlock from "../BanBlock.svelte";

  let blue_team, blue_name, red_team , red_name, current_map;

 $: if ($matchupData.switched == 0){
    blue_name = $matchupData.blue;
    blue_team = "1";
    red_name = $matchupData.red;
    red_team = "2";
  } else if ($matchupData.switched == 1){
    blue_name = $matchupData.red;
    blue_team = "2";
    red_name = $matchupData.blue;
    red_team = "1";
  }


$: entries = Object.entries($playedMaps ?? {})
    .map(([key, value]) => ({
      id: Number(key),
      ...value
    }))
    .sort((a, b) => a.id - b.id);

$: latest = entries?.[current_map] || entries.at(-1);


let update_sel_map = (newData) => {
    current_map =newData;
  }

  onMount(()=>{maps.load(); heros.load();});



</script>

<div class="h-[90%] w-full flex">
  {#if $maps.length == 0}
    <p>Loading…</p>
  {:else if $maps.length != 0}
  <div class="flex w-[25%] object-contain">
  <ImgPicker items={$maps} selectedItem={latest} target={"map"} mode={"mappick"}/>
  </div>
  {/if}

  <div class="w-[50%]">

    <div class="w-full h-[20%] bg-green-700">
    <Scaled width={960} height={180} fit="contain">
      <ScoreControl selected_map ={update_sel_map}/> 
    </Scaled>
    </div>
    <div class="flex  w-full h-[80%]">
      <div class="flex h-full w-full object-contain bg-blue-200">
      {#if $heros.length == 0}
    <p>Loading…</p>
  {:else if $heros.length != 0}
          <ImgPicker items={$heros} selectedItem={latest} target={"ban"} mode={"ban"} team={blue_team} title={blue_name}/>
          {/if}
      </div>
      <div class="flex h-full w-full object-contain bg-red-700">
      {#if $heros.length == 0}
    <p>Loading…</p>
  {:else if $heros.length != 0}
        <ImgPicker items={$heros} selectedItem={latest} target={"ban"} mode={"ban"} team={red_team} title={red_name}/>
        {/if}
      </div>
    </div>
  </div>
  <div class="w-[25%]">

    <EventLogger></EventLogger>
  </div>
</div>
<div class="w-full h-[10%] flex object-contain">
  {#each entries as map}
    <BanBlock round={map.id} t1_ban={map.ban_red} t2_ban={map.ban_blue}/>
  {/each}
</div>