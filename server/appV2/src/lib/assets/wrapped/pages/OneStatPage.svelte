<script>
  import Stage from '../Stage.svelte';
  import Header from '../Header.svelte';
  import Footer from '../Footer.svelte';
  import FadeIn from '$lib/assets/animations/FadeIn.svelte';
  import CountUp from '$lib/assets/animations/CountUp.svelte';

  let {
    team,
    top = 'You have played',
    stat_count = "",
    stat = 'Maps',
    bottom = 'That’s above average',
    step = 900, // ms between blocks
    overwrite = false,
    bg_url = ""
  } = $props();

  const BASE_SIZE = 250;   // px, size that fits MAX_CHARS characters on one line
  const MIN_SIZE = 90;     // px, never go below this
  const MAX_CHARS = 8;     // characters per line at BASE_SIZE

  // Greedy word wrap by character count; returns the longest resulting line.
  function longestLine(text, maxChars) {
    let longest = 0;
    let current = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      if (current === 0) {
        current = word.length;
      } else if (current + 1 + word.length <= maxChars) {
        current += 1 + word.length;
      } else {
        // break at a space: restart counting
        longest = Math.max(longest, current);
        current = word.length;
      }
    }
    return Math.max(longest, current);
  }

  let statSize = $derived.by(() => {
    const full = `${stat_count ?? ""} ${stat ?? ""}`.trim();
    const len = longestLine(full, MAX_CHARS);
    if (len <= MAX_CHARS) return BASE_SIZE;
    return Math.max(MIN_SIZE, (Math.round(BASE_SIZE * MAX_CHARS / len)-10));
  });
</script>

<Stage color={team.color} overwrite={overwrite} bg_url={bg_url}>
  <Header season={team.season} />

  <div class="content">
    <FadeIn delay={300}>
      <p class="tk top">{top}</p>
    </FadeIn>
    <FadeIn delay={300 + step}>
      <p class="tk stat" style="font-size: {statSize}px">
        {#if stat_count != null && stat_count != ""}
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
  .stat { font-weight: 600; line-height: .9; color: var(--c); }
  .bottom { font-size: 60px; }
</style>