<script>
  import Stage from '../Stage.svelte';
  import Header from '../Header.svelte';
  import TeamHero from '../TeamHero.svelte';
  import HistoryPanel from '../HistoryPanel.svelte';
  import Footer from '../Footer.svelte';

  let { team, history } = $props();
</script>

<Stage color={team.color}>
  <Header season={team.season} />
  <TeamHero {team} />
  <HistoryPanel {history} />
  <Footer />
</Stage>
