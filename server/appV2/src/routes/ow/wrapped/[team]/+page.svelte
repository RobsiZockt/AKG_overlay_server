<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import Pager from '$lib/assets/wrapped/Pager.svelte';
  import OverviewPage from '$lib/assets/wrapped/pages/OverviewPage.svelte';;
  import HistoryPage from '$lib/assets/wrapped/pages/HistoryPage.svelte';
  import OneStatPage from '$lib/assets/wrapped/pages/OneStatPage.svelte';
  import { teamdata } from '$lib/stores/TeamData.js';

  let { data } = $props();

  // Order of pages. Each entry in `stats` becomes its own page.
  const pages = $derived.by(() => {
    const { team, rankings, record, maps, history, stats = [] } = data.wrapped;
    return [
      ...stats.map((s) => ({ component: OneStatPage, props: { team, ...s } })),
      { component: OverviewPage, props: { team, rankings, record, maps } },
      ...(history ? [{ component: HistoryPage, props: { team, history } }] : [])
    ];
  });

  // ?page= is 1-based; anything invalid falls back into range
  const index = $derived.by(() => {
    const n = Math.trunc(Number(page.url.searchParams.get('page'))) || 1;
    return Math.min(Math.max(n, 1), pages.length) - 1;
  });
  const current = $derived(pages[index]);

  function show(i) {
    const url = new URL(page.url);
    url.searchParams.set('page', i + 1);
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }
</script>
<svelte:head>
  <title>OW Uniliga Wrapped - {data.wrapped.team.name}</title>
</svelte:head>

<!-- key: remount on every page so the animations replay -->
{#key index}
  <current.component {...current.props} />
{/key}

<Pager {index} count={pages.length} onchange={show} />
