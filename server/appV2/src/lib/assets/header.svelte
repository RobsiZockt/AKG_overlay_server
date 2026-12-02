<script>
  import { matchupData } from '$lib/stores/matchupData';
  import { playedMaps } from '$lib/stores/playedMapsUpdate';
  import { streamConfData } from '$lib/stores/streamConfData';
  import Bans from './Bans.svelte';
  import ScoreStripes from './ScoreStripes.svelte';

  // Colors are tied to the side, not the team
  const LEFT_COLOR = '#00a2d9';
  const RIGHT_COLOR = '#ca4b5d';

  const latest = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value }))
      .sort((a, b) => a.id - b.id)
      .at(-1)
  );

  const maxScore = $derived($streamConfData?.ruleset?.max_score || 3);

  const blue = $derived({
    logo: $matchupData.blue_logo,
    name: $matchupData.blue,
    score: $matchupData.blue_score,
    ban: latest?.ban_blue
  });

  const red = $derived({
    logo: $matchupData.red_logo,
    name: $matchupData.red,
    score: $matchupData.red_score,
    ban: latest?.ban_red
  });

  const switched = $derived($matchupData.switched == 1);
  const left = $derived(switched ? red : blue);
  const right = $derived(switched ? blue : red);
</script>

<div class="w-screen h-[68px] relative flex">
  <!-- Left section -->
  <div
    class="flex-1 flex items-center justify-start pl-2 bg-[#000000ee]"
    style="background-image: linear-gradient(to right, {LEFT_COLOR}59, transparent);"
  >
    <div class="h-full aspect-square flex items-center justify-center p-1">
      <img src={left.logo} class="h-auto aspect-square object-cover" alt="Left" />
    </div>

    <div class="h-full w-[2px] bg-black"></div>

    <span class="font-arial text-white w-full text-[40px] pl-2">
      {left.name}
    </span>
  </div>
  <Bans hero={left.ban} size={68} mode="header" />

  <ScoreStripes max={maxScore} score={Number(left.score)} color={LEFT_COLOR} side="left" />

  <!-- Middle spacer -->
  <div id="h-mid-spacer" class="w-[30%] flex-shrink-0"></div>

  <ScoreStripes max={maxScore} score={Number(right.score)} color={RIGHT_COLOR} side="right" />
  <Bans hero={right.ban} size={68} mode="header" />

  <!-- Right section -->
  <div
    class="flex-1 flex items-center justify-end pr-2 bg-[#000000ee]"
    style="background-image: linear-gradient(to left, {RIGHT_COLOR}59, transparent);"
  >
    <span class="text-white text-[40px] font-arial pr-2">
      {right.name}
    </span>

    <div class="h-full w-[2px] bg-black"></div>

    <div class="h-full aspect-square flex items-center justify-center p-1">
      <img src={right.logo} class="h-auto aspect-square object-cover" alt="Right" />
    </div>
  </div>
</div>