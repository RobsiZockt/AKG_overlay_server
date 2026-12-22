<script>
  import Stage from '../Stage.svelte';
  import Header from '../Header.svelte';
  import Footer from '../Footer.svelte';
  import FadeIn from '$lib/assets/animations/FadeIn.svelte';
  import CountUp from '$lib/assets/animations/CountUp.svelte';

  let {
    team,
    top = 'You have played',
    stat_count="",
    stat = 'Maps',
    bottom = 'That’s above average',
    step = 900 // ms between blocks
  } = $props();
</script>

<Stage color={team.color}>
  <Header season={team.season} />

  <div class="content">
    <FadeIn delay={300}>
      <p class="tk top">{top}</p>
    </FadeIn>
    <FadeIn delay={300 + step}>
      <p class="tk stat">
        {#if stat_count != null}
          <CountUp from={0} to={Number(stat_count)} delay={300 + step} />
        {/if}
        {stat}
      </p>
    </FadeIn>
    <FadeIn delay={300 + step * 2 + 600}>
      <p class="tk dim bottom">{bottom}</p>
    </FadeIn>
  </div>

  <Footer />
</Stage>

<style>
  .content {
    flex: 1; display: flex; flex-direction: column; justify-content: center;
    gap: 40px; text-align: center;
  }
  p { margin: 0; }
  .top { font-size: 76px; }
  .stat { font-size: 260px; font-weight: 600; line-height: .9; color: var(--c); }
  .bottom { font-size: 60px; }
</style>
