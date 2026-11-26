<!-- TeamCompare -->
<script>
  let { match = {} } = $props();

  // a value counts as present only if it is a real number (0 is valid!)
  const ok = (v) => typeof v === 'number' && Number.isFinite(v);
  const get = (m, t, k) => (ok(m?.[`${t}_${k}`]) ? m[`${t}_${k}`] : null);

  // value(): number used for the comparison (null = missing / not comparable)
  // show():  text displayed in the cell (null = missing -> placeholder)
  const rows = [
    {
      label: 'Rating', better: 'high', dec: 1,
      value: (m, t) => get(m, t, 'rating')
    },
    {
      label: 'Used Dev.', better: 'low', dec: 1,
      // compared by the sum, displayed as the breakdown
      value: (m, t) => {
        const rd = get(m, t, 'rd'), eff = get(m, t, 'effective_deviation');
        return rd === null || eff === null ? null : rd + eff;
      },
      show: (m, t) => {
        const rd = get(m, t, 'rd'), eff = get(m, t, 'effective_deviation');
        if (rd === null || eff === null) return null;
        return `${rd.toFixed(1)} ${eff < 0 ? '−' : '+'} ${Math.abs(eff).toFixed(1)}`;
      }
    },
    {
      label: 'Map Games', better: null, dec: 0,
      value: (m, t) => get(m, t, 'map_games')
    },
    {
      // display only, nothing to compare
      label: 'Weight', hint: 'map / overall',
      show: (m, t) => {
        const map = get(m, t, 'map_weight'), all = get(m, t, 'overall_weight');
        if (map === null || all === null) return null;
        const f = (v) => Number(v.toFixed(1)); // 100.0 -> 100, 0.0 -> 0
        return `${f(map)}% / ${f(all)}%`;
      }
    }
  ];

  const display = (row, t) => {
    if (row.show) return row.show(match, t);
    const v = row.value?.(match, t) ?? null;
    return v === null ? null : v.toFixed(row.dec);
  };

  const teamName = (t) =>
    match?.[`${t}_kurz`] && match?.[`${t}_name`]
      ? `[${match[`${t}_kurz`]}] ${match[`${t}_name`]}`
      : null;

  // winner is only marked once both probabilities exist
  const winner = $derived(
    ok(match?.team1_win_probability) && ok(match?.team2_win_probability)
      ? (match.team1_win_probability >= match.team2_win_probability ? 1 : 2)
      : 0
  );

  const mapName = $derived(match?.map_name ? match.map_name.replaceAll('_', ' ') : null);
</script>

{#snippet awaiting()}
  <span class="text-gray-500 text-sm italic normal-case tracking-normal animate-pulse">awaiting data...</span>
{/snippet}

{#snippet cell(text)}
  {#if text !== null}{text}{:else}{@render awaiting()}{/if}
{/snippet}

<div class="w-full max-w-[1330px] font-mono">

  <!-- Header: Team A | Map | Team B -->
  <div class="grid grid-cols-[1fr_220px_1fr] w-full h-12 bg-white/10
              border-x border-white/25 border-y border-y-white/40
              text-yellow-300 uppercase tracking-widest text-sm
              drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">
    <div class="flex items-center justify-center px-4 min-w-0">
      <span class="truncate">{@render cell(teamName('team1'))}</span>
    </div>
    <div class="flex items-center justify-center px-4 border-x border-white/15 text-gray-400 min-w-0">
      <span class="truncate">{@render cell(mapName)}</span>
    </div>
    <div class="flex items-center justify-center px-4 min-w-0">
      <span class="truncate">{@render cell(teamName('team2'))}</span>
    </div>
  </div>

  <!-- Rows -->
  {#each rows as row}
    {@const a = row.value?.(match, 'team1') ?? null}
    {@const b = row.value?.(match, 'team2') ?? null}
    {@const diff = a !== null && b !== null ? Math.abs(b - a) : null}
    {@const side =
      diff === null || !row.better || a === b ? 0
      : (row.better === 'high' ? a > b : a < b) ? 1 : 2}

    <div class="grid grid-cols-[1fr_220px_1fr] w-full h-14 text-xl
                border-x border-white/25 border-b border-b-white/10 text-gray-200
                drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">

      <!-- Team A value -->
      <div class="flex items-center justify-center px-4 min-w-0
                  {side === 1 ? 'text-yellow-300 font-bold bg-yellow-300/5' : ''}
                  {winner === 1 ? 'shadow-[inset_3px_0_0_0_#fde047]' : ''}">
        {@render cell(display(row, 'team1'))}
      </div>

      <!-- Middle: label + difference -->
      <div class="flex flex-col items-center justify-center border-x border-white/15 bg-white/5">
        <span class="text-xs uppercase tracking-widest text-gray-400">{row.label}</span>
        <span class="text-sm text-gray-200">
          {#if diff !== null}
            {side === 1 ? '◀ ' : ''}{diff.toFixed(row.dec)}{side === 2 ? ' ▶' : ''}
          {:else}
            <span class="text-gray-500">{row.hint ?? '–'}</span>
          {/if}
        </span>
      </div>

      <!-- Team B value -->
      <div class="flex items-center justify-center px-4 min-w-0
                  {side === 2 ? 'text-yellow-300 font-bold bg-yellow-300/5' : ''}
                  {winner === 2 ? 'shadow-[inset_-3px_0_0_0_#fde047]' : ''}">
        {@render cell(display(row, 'team2'))}
      </div>
    </div>
  {/each}
</div>