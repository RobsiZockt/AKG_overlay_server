<script>
  let { url = null, name, tag } = $props();
</script>

<div class="logo">
  {#if url}
    <img src={url} alt="{name} logo" />
  {:else}
    <svg viewBox="0 0 100 100" aria-label="Placeholder logo">
      <path d="M50 6 L90 22 V52 C90 74 72 90 50 96 C28 90 10 74 10 52 V22 Z"
            fill="none" stroke="currentColor" stroke-width="4" />
      <text x="50" y="62" text-anchor="middle" font-size="34" fill="currentColor"
            font-family="Teko, sans-serif">{tag}</text>
    </svg>
  {/if}
</div>

<style>
  .logo { flex: none; width: 220px; height: 220px; color: #e5e7eb; display: grid; place-items: center;
          background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.25); }
  img, svg { width: 82%; height: 82%; object-fit: contain; }
</style>
