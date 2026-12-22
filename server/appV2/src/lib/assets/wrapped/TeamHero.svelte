<script>
  import Panel from './Panel.svelte';
  import TeamLogo from './TeamLogo.svelte';
  let { team } = $props();
</script>

<Panel class="hero">
  <TeamLogo url={team.logoUrl} name={team.name} tag={team.tag} />
  <div class="name">
    <h1 class="tk">{team.name}</h1>
    <span class="tk dim tagline">{team.tag}</span>
  </div>
</Panel>

<style>
  :global(.panel.hero) { display: flex; gap: 48px; align-items: center; height: 330px; padding-top: 46px; flex: none; }
  h1 { margin: 0; font-size: 124px; font-weight: 600; line-height: .95; }
  .tagline { font-size: 44px; margin-top: 10px; }
</style>
