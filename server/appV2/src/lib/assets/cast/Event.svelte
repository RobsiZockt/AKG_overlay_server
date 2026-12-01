<script>
  import { onMount } from "svelte";

  let { type, data } = $props();
  let event_text = "";
  let img_path = "";
  let text_element = $state();
  let img_h = $state(0);
  let img_w = $state(0);
  let aspect_ratio = $state(1);

  const system_events = ["SET_MAP_SCORE", "SWAP_SIDE", "LOAD_TEAM"];
  const events = ["MAP_PICK", "HERO_BAN", "MAP_WON", "MAP_DRAWN"];

  // accent bar colour per event type (tokens from the style sheet)
  const accents = {
    MAP_PICK: "#fde047",  // yellow-300
    HERO_BAN: "#f87171",  // red-400
    MAP_WON: "#fde047",
    MAP_DRAWN: "#6b7280"  // gray-500
  };
  const accent = accents[type] ?? "#6b7280";

  switch (type) {
    case "MAP_PICK":
      event_text = `${data.team} picked ${data.map}`;
      img_path = data.img_path;
      break;
    case "HERO_BAN":
      event_text = `${data.team} banned ${data.hero}`;
      img_path = data.img_path;
      break;
    case "MAP_WON":
      event_text = `${data.team} Won`;
      break;
    case "MAP_DRAWN":
      event_text = "Map draw, skipping calculation";
      break;
    default:
      event_text = "UNKNOWN EVENT_TYPE HAPPENED";
      break;
  }

  onMount(() => {
    if (!text_element) return;

    if (img_path) {
      const img = new Image();
      img.onload = () => {
        aspect_ratio = img.naturalWidth / img.naturalHeight;
        updateImageSize();
      };
      img.src = img_path;
    }

    const obs = new ResizeObserver(() => updateImageSize());
    obs.observe(text_element);
    return () => obs.disconnect();
  });

  function updateImageSize() {
    if (!text_element || !aspect_ratio) return;
    const txt_h = text_element.getBoundingClientRect().height;
    const parentWidth = text_element.parentElement.getBoundingClientRect().width;
    const max_w = parentWidth * 0.4;
    img_h = Math.min(txt_h, max_w / aspect_ratio);
    img_w = img_h * aspect_ratio;
  }

  const label = type.replaceAll("_", " ");
</script>

{#if system_events.includes(type)}
  <!-- system events: quiet, muted, no image -->
  <div class="w-full h-fit px-4 py-2 bg-white/5 border border-white/10 font-mono
              shadow-[inset_3px_0_0_0_#6b7280]">
    <span class="text-sm text-gray-400 drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">
      {#if type == "SET_MAP_SCORE"}
        Set {data.team} Team Score to {data.score}
      {:else if type == "SWAP_SIDE"}
        Swapped Team Sides
      {:else if type == "LOAD_TEAM"}
        Loaded {data.team} onto Slot {data.slot}
      {:else}
        {type} | {JSON.stringify(data)}
      {/if}
    </span>
  </div>
{:else if events.includes(type)}
  <div
    class="w-full flex items-stretch overflow-hidden bg-[#1e1e1e] border border-white/25 font-mono
           shadow-[inset_3px_0_0_0_var(--accent)]"
    style="--accent: {accent}"
  >
    <div bind:this={text_element} class="flex-1 min-w-0 pl-5 pr-4 py-3">
      <div class="text-xs uppercase tracking-widest text-gray-500">{label}</div>
      <div class="text-base text-gray-100 drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">
        {event_text}
      </div>
    </div>

    {#if img_path != ""}
      <div
        class="shrink-0 self-center border-l border-white/25 bg-center bg-cover bg-no-repeat"
        style="width: {img_w}px; height: {img_h}px; background-image: url('{img_path}');"
      ></div>
    {/if}
  </div>
{/if}