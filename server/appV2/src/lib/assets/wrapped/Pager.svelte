<script>
  // Invisible click zones on the left and right half, plus arrow keys.
  let { index, count, onchange } = $props();

  const go = (dir) => {
    const next = index + dir;
    if (next >= 0 && next < count) onchange(next);
  };

  function onkeydown(e) {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  }
</script>

<svelte:window {onkeydown} />

{#if index > 0}
  <button class="prev" onclick={() => go(-1)} aria-label="Previous page">‹</button>
{/if}
{#if index < count - 1}
  <button class="next" onclick={() => go(1)} aria-label="Next page">›</button>
{/if}

<style>
  button {
    position: fixed; top: 0; bottom: 0; width: 50%; z-index: 10;
    display: flex; align-items: center; padding: 0 16px;
    background: none; border: 0; cursor: pointer;
    font-size: 56px; color: rgba(255,255,255,.3);
    -webkit-tap-highlight-color: transparent;
  }
  button:hover { color: #fff; }
  .prev { left: 0; justify-content: flex-start; }
  .next { right: 0; justify-content: flex-end; }
</style>
