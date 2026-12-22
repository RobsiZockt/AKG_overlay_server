<script>
  // 1080×1920 canvas, scaled to the viewport. Shared by every page.
  import './wrapped.css';
  let { color, children } = $props();

  const W = 1080, H = 1920;
  let vw = $state(W), vh = $state(H);
  const scale = $derived(Math.min(vw / W, vh / H));
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Teko:wght@500;600&display=swap" rel="stylesheet" />
</svelte:head>
<svelte:window bind:innerWidth={vw} bind:innerHeight={vh} />

<div class="viewport">
  <div class="frame" style="width:{W * scale}px; height:{H * scale}px">
    <main class="stage" style="--c:{color}; transform:scale({scale})">
      {@render children()}
    </main>
  </div>
</div>

<style>
  :global(html, body) { margin: 0; height: 100%; background: #050505; }
  .viewport { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .frame { position: relative; flex: none; }
  .stage {
    position: absolute; top: 0; left: 0; width: 1080px; height: 1920px;
    transform-origin: 0 0; box-sizing: border-box; padding: 72px 80px;
    display: flex; flex-direction: column; gap: 36px; overflow: hidden;
    font-family: Teko, 'Arial Narrow', Arial, sans-serif;
    text-transform: uppercase; letter-spacing: .03em; line-height: 1.1; color: #e5e7eb;
    background:
      radial-gradient(900px 700px at 15% 0%, color-mix(in srgb, var(--c) 30%, transparent), transparent 70%),
      #0a0a0a;
  }
  .stage::before {
    content: ''; position: absolute; top: 0; right: 140px; width: 90px; height: 100%;
    background: color-mix(in srgb, var(--c) 14%, transparent);
    transform: skewX(-24deg); transform-origin: top; pointer-events: none;
  }
  .stage > :global(*) { position: relative; z-index: 1; }
</style>
