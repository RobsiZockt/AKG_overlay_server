<script>
  import Stage from '../Stage.svelte';
  import Header from '../Header.svelte';
  import TeamHero from '../TeamHero.svelte';
  import MainRanking from '../MainRanking.svelte';
  import RankSlots from '../RankSlots.svelte';
  import Record from '../Record.svelte';
  import MapCard from '../MapCard.svelte';
  import Footer from '../Footer.svelte';

  let { team, rankings, record, maps } = $props();
</script>

<Stage color={team.color}>
  <Header season={team.season} />
  <TeamHero {team} />
  <div class="rankings">
    <MainRanking ranking={rankings.main} />
    <RankSlots extra={rankings.extra} />
  </div>
  <Record {record} />
  <div class="maps">
    {#each maps as map (map.kind)}
      <MapCard {map} />
    {/each}
  </div>
  <Footer />
</Stage>

<style>
  .rankings { display: flex; flex-direction: column; gap: 24px; flex: none; }
  .maps { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; flex: 1; min-height: 0; }
</style>
