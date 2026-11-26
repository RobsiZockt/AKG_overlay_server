<script>
  import Background from '$lib/assets/Background.svelte';
  import ForegroundBlock from '$lib/assets/ForegroundBlock.svelte';
  import FooterBar from '$lib/assets/FooterBar.svelte';
  import Bans from '$lib/assets/Bans.svelte';
  import Score from '$lib/assets/map_display/Score.svelte';
  import CurrentScore from '$lib/assets/map_display/CurrentScore.svelte';
  import FadeInLeft from '$lib/assets/animations/FadeInLeft.svelte';

  import { matchupData } from '$lib/stores/matchupData';
  import { playedMaps } from '$lib/stores/playedMapsUpdate';

  const BLUE = '#00a2d9';
  const RED = '#ca4b5d';

  let entries = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value, mapKey: key }))
      .sort(
        (a, b) =>
          (a.id - b.id) ||
          a.mapKey.localeCompare(b.mapKey, undefined, { numeric: true })
      )
  );
  let latest = $derived(entries.at(-1));
</script>

<div class="flex h-[100vh] w-full items-center justify-center overflow-hidden">
  <div class="relative flex gap-1 w-[2000px] h-[900px] items-center justify-center">
    {#each entries.filter((m) => m.name !== '') as item (item.mapKey)}
      {#if item.mapKey === latest?.mapKey}
        <div class="relative w-[1500px] h-full overflow-hidden">
          <FadeInLeft delay={300}>
            <Background Map_url={item.image} />

            <ForegroundBlock position="left" Team_logo={$matchupData.blue_logo} Team_kurz={$matchupData.blue_short} color={BLUE} />
            
            <CurrentScore blue={item.score_blue} red={item.score_red} />
            
            <ForegroundBlock position="right" Team_logo={$matchupData.red_logo} Team_kurz={$matchupData.red_short} color={RED} />

            <FooterBar Map_name={item.name} Map_type={item.type} />

            <Bans position="left" hero={item.ban_blue} size={160} />
            <Bans position="right" hero={item.ban_red} size={160} />
          </FadeInLeft>
        </div>
      {:else}
        {@const draw = Number(item.score_blue) === Number(item.score_red)}
        {@const blueWon = Number(item.score_blue) > Number(item.score_red)}
        <div class="relative w-[450px] h-full overflow-hidden">
          <FadeInLeft>
            <Background Map_url={item.image} />
            {#if !draw}
              <ForegroundBlock
                position=""
                Team_logo={blueWon ? $matchupData.blue_logo : $matchupData.red_logo}
                Team_kurz={blueWon ? $matchupData.blue_short : $matchupData.red_short}
                color={blueWon ? BLUE : RED}
              />
            {/if}
            <Score red_score={item.score_red} blue_score={item.score_blue} />
            <FooterBar Map_name={item.name} Map_type={item.type} />
          </FadeInLeft>
        </div>
      {/if}
    {:else}
      <p>Waiting for data…</p>
    {/each}
  </div>
</div>