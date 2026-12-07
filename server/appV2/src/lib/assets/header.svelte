<script>
  import { matchupData } from '$lib/stores/matchupData';
  import { playedMaps } from '$lib/stores/playedMapsUpdate';
  import { streamConfData } from '$lib/stores/streamConfData';
  import Bans from './Bans.svelte';
  import ScoreStripes from './ScoreStripes.svelte';
  import { onMount } from 'svelte';

  // Colors are tied to the side, not the team
  const LEFT_COLOR = '#00a2d9';
  const RIGHT_COLOR = '#ca4b5d';

  const HEADER_H = 85;
  let predData =$state({});


  const latest = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value }))
      .sort((a, b) => a.id - b.id)
      .at(-1)
  );

async function getPredData() {
    try {
      const res = await fetch(`/api/pred/predict_current`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      predData = await res.json();
    } catch (err) {
      console.warn(err);
    }
  }
getPredData()

  const maxScore = $derived($streamConfData?.ruleset?.max_score || 3);

  // TODO: replace placeholders with real data
  const blue = $derived({
    logo: $matchupData.blue_logo,
    name: $matchupData.blue,
    score: $matchupData.blue_score,
    ban: latest?.ban_blue,
    pos: predData.team2_rank || NaN,
    rating: predData.team2_rating || NaN,
    mapDiff: predData.team2_effective_deviation || 0
  });

  const red = $derived({
    logo: $matchupData.red_logo,
    name: $matchupData.red,
    score: $matchupData.red_score,
    ban: latest?.ban_red,
    pos: predData.team1_rank || NaN,
    rating: predData.team1_rating || NaN,
    mapDiff: predData.team1_effective_deviation || 0
  });

  const switched = $derived($matchupData.switched == 1);
  const left = $derived(switched ? red : blue);
  const right = $derived(switched ? blue : red);


  onMount(()=>{
    document.addEventListener("visibilitychange",async()=>{
        if(!document.hidden){
            getPredData();
        }
    })
})
</script>

{#snippet nameBlock(team, align)}
  <div
    class="h-full flex flex-col justify-center gap-1 min-w-0 {align === 'right' ? 'items-end pr-2' : 'items-start pl-2'}"
  >
    <span class="font-arial text-white text-[40px] leading-[44px] whitespace-nowrap">
      {team.name}
    </span>
    <div class="flex items-center text-white/90 text-[14px] leading-none font-arial">
      <span>Rank: <b class="text-white">{team.pos}</b></span>
      <div class="w-[16px]"></div>
      <span>Rating: <b class="text-white">{team.rating}</b></span>
      <span><b class={team.mapDiff > 0 ? "text-green-400": team.mapDiff < 0 ?"text-red-400" : "text-white"}>{team.mapDiff >= 0 ? '+' : ''}{team.mapDiff.toFixed(2)}</b></span>
    </div>
  </div>
{/snippet}

<div class="w-screen h-[85px] relative flex">
  <!-- Left section -->
  <div
    class="flex-1 flex items-center justify-start pl-2 bg-[#000000ee]"
    style="background-image: linear-gradient(to right, {LEFT_COLOR}59, transparent);"
  >
    <div class="h-full aspect-square flex items-center justify-center p-1">
      <img src={left.logo} class="h-auto aspect-square object-cover" alt="Left" />
    </div>

    <div class="h-full w-[2px] bg-black"></div>

    {@render nameBlock(left, 'left')}
  </div>
  <Bans hero={left.ban} size={HEADER_H} mode="header" />

  <ScoreStripes max={maxScore} score={Number(left.score)} color={LEFT_COLOR} side="left" />

  <!-- Middle spacer -->
  <div id="h-mid-spacer" class="w-[35%] flex-shrink-0"></div>

  <ScoreStripes max={maxScore} score={Number(right.score)} color={RIGHT_COLOR} side="right" />
  <Bans hero={right.ban} size={HEADER_H} mode="header" />

  <!-- Right section -->
  <div
    class="flex-1 flex items-center justify-end pr-2 bg-[#000000ee]"
    style="background-image: linear-gradient(to left, {RIGHT_COLOR}59, transparent);"
  >
    {@render nameBlock(right, 'right')}

    <div class="h-full w-[2px] bg-black"></div>

    <div class="h-full aspect-square flex items-center justify-center p-1">
      <img src={right.logo} class="h-auto aspect-square object-cover" alt="Right" />
    </div>
  </div>
</div>