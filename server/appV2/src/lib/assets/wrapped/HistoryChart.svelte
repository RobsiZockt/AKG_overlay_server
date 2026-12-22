<script>
  import Reveal from '../animations/Reveal.svelte';
  import { yScale } from './chartScale.js';

  // data: [{ day, value }]. invert = lower is better (placement).
  let { label, data, invert = false, minSpan = 100, floor = 0, prefix = '' } = $props();

  const W = 412, H = 160, L = 66, R = 12, T = 10, B = 32;

  const points = $derived([...data].sort((a, b) => a.day - b.day));
  const first = $derived(points[0]);
  const last = $derived(points.at(-1));
  const scale = $derived(points.length ? yScale(points.map((p) => p.value), { minSpan, floor }) : null);

  // positive = improvement
  const delta = $derived(points.length ? Math.round(invert ? first.value - last.value : last.value - first.value) : 0);

  const x = (day) => first.day === last.day
    ? (L + W - R) / 2
    : L + ((day - first.day) / (last.day - first.day)) * (W - L - R);
  const y = (v) => {
    const t = (v - scale.lo) / (scale.hi - scale.lo);
    return T + (invert ? t : 1 - t) * (H - T - B);
  };
  const line = $derived(scale ? points.map((p) => `${x(p.day)},${y(p.value)}`).join(' ') : '');
</script>

<div class="chart">
  <div class="head">
    <span class="tk dim">{label}</span>
    {#if last}
      <span class="tk">{prefix}{Math.round(last.value)}</span>
      {#if delta}
        <span class="tk" class:up={delta > 0} class:down={delta < 0}>{delta > 0 ? '▲' : '▼'} {Math.abs(delta)}</span>
      {/if}
    {/if}
  </div>

  {#if scale}
    <svg width={W} height={H} viewBox="0 0 {W} {H}" role="img" aria-label="{label} history">
      {#each scale.ticks as t}
        <line class="grid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
        <text x={L - 12} y={y(t) + 9} text-anchor="end">{prefix}{t}</text>
      {/each}
      <text x={L} y={H - 4}>Day {first.day}</text>
      {#if last.day !== first.day}
        <text x={W - R} y={H - 4} text-anchor="end">Day {last.day}</text>
      {/if}
    </svg>
    <div class="overlay">
      <Reveal>
        <svg width={W} height={H} viewBox="0 0 {W} {H}" aria-hidden="true">
          <polyline points={line} />
          <circle cx={x(last.day)} cy={y(last.value)} r="7" />
        </svg>
      </Reveal>
    </div>
  {:else}
    <span class="tk dim">No history yet</span>
  {/if}
</div>

<style>
  .chart { position: relative; width: 412px; }
  .head { display: flex; gap: 14px; height: 40px; font-size: 36px; }
  .up { color: #35a652; }
  .down { color: #ca4b5d; }
  svg { display: block; overflow: visible; }
  .overlay { position: absolute; top: 40px; left: 0; }
  text { fill: #9ca3af; font-size: 24px; }
  .grid { stroke: rgba(255,255,255,.14); }
  polyline { fill: none; stroke: var(--c); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; }
  circle { fill: #fff; stroke: var(--c); stroke-width: 4; }
</style>
