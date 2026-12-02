<script>
  //@ts-nocheck
  import ImgPicker from "$lib/assets/cast/ImgPicker.svelte";
  import ScoreControl from "../ScoreControl.svelte";
  import { onMount } from "svelte";
  import { maps } from "$lib/stores/maps";
  import { heros } from "$lib/stores/heros";
  import { playedMaps } from "$lib/stores/playedMapsUpdate";
  import { matchupData } from "$lib/stores/matchupData";
  import EventLogger from "../EventLogger.svelte";
  import Scaled from "$lib/assets/wrapper/Scaled.svelte";
  import BanBlock from "../BanBlock.svelte";
  import Panel from "../Panel.svelte";

  let current_map = $state();

  const switched = $derived($matchupData.switched == 1);
  const blue_name = $derived(switched ? $matchupData.red : $matchupData.blue);
  const blue_team = $derived(switched ? "2" : "1");
  const red_name = $derived(switched ? $matchupData.blue : $matchupData.red);
  const red_team = $derived(switched ? "1" : "2");

  const entries = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value }))
      .sort((a, b) => a.id - b.id)
  );

  const latest = $derived(entries?.[current_map] || entries.at(-1));

  function update_sel_map(newData) {
    current_map = newData;
  }

  onMount(() => {
    maps.load();
    heros.load();
  });
</script>

{#snippet heroPicker(team, name)}
  {#if $heros.length == 0}
    <p class="p-4 text-gray-400">Loading…</p>
  {:else}
    <ImgPicker items={$heros} selectedItem={latest} target="ban" mode="ban" {team} title={name} color={team=="2"?"blue":"red"} />
  {/if}
{/snippet}

<div class="h-[90%] w-full flex">
  <!-- left: map picker -->
  <div class="w-[25%] h-full">
    <Panel color="#9ca3af" angle={66}>
      {#if $maps.length == 0}
        <p class="p-4 text-gray-400">Loading…</p>
      {:else}
        <ImgPicker items={$maps} selectedItem={latest} target="map" mode="mappick" />
      {/if}
    </Panel>
  </div>

  <!-- center -->
  <div class="w-[50%] h-full">
    <div class="w-full h-[20%] flex object-contain">
      <Panel color="#fde047" washPct={12} glowPct={8} angle={66}>
        <Scaled width={956} height={148} >
          <ScoreControl selected_map={update_sel_map} />
        </Scaled>
      </Panel>
    </div>

    <div class="flex w-full h-[80%]">
      <Panel color="#00a2d9" angle={66}>
        {@render heroPicker(blue_team, blue_name)}
      </Panel>
      <Panel color="#ca4b5d" angle={114}>
        {@render heroPicker(red_team, red_name)}
      </Panel>
    </div>
  </div>

  <!-- right: logger -->
  <div class="w-[25%] h-full">
    <Panel color="#9ca3af" angle={114}>
      <EventLogger />
    </Panel>
  </div>
</div>

<div class="w-full h-[10%] flex object-contain">
<Panel color="#000000">
  {#each entries as map}
    <BanBlock round={map.id} t1_ban={map.ban_red} t2_ban={map.ban_blue} />
  {/each}
  </Panel>
</div>