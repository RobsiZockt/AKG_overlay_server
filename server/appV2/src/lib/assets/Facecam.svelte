<script>
    import SplitRevealBox from "./animations/SplitRevealBox.svelte";

    // Design resolution (= size "l")
    const BASE_W = 1213;
    const BASE_H = 720;

    const SCALES = { s: 0.7, m: 0.85, l: 1, xl: 1.5 };

    let open = $state(false);
    let { name = "", social = "", img = "", trigger = false, ico = "", size = "l" } = $props();

    let scale  = $derived(SCALES[size] ?? 1);
    let width  = $derived(Math.round(BASE_W * scale));
    let height = $derived(Math.round(BASE_H * scale));

    $effect(() => {
      if (name != "") {
        if (trigger == true) {
          const t = setTimeout(() => open = true, 400);
          return () => clearTimeout(t);
        }
        if (trigger == false) open = false;
      }
    });
</script>

<SplitRevealBox {open} {width} {height} color="#348333">
  <!-- Outer box: takes the scaled layout size -->
  <div style="width:{width}px; height:{height}px;" class="overflow-hidden">
    <!-- Inner box: original resolution, scaled visually -->
    <div
      class="h-[720px] w-[1213px] flex justify-center origin-top-left"
      style="transform: scale({scale});"
    >
      <div class="h-full w-fit flex flex-col">

        <!-- Cam + Sides -->
        <div class="flex h-[88%]">
          <div class="h-full w-[10px] flex flex-col">
            <div class="w-full h-1/6 bg-[#e40303]"></div>
            <div class="w-full h-1/6 bg-[#ff8c00]"></div>
            <div class="w-full h-1/6 bg-[#ffed00]"></div>
            <div class="w-full h-1/6 bg-[#008026]"></div>
            <div class="w-full h-1/6 bg-[#004cff]"></div>
            <div class="w-full h-1/6 bg-[#732982]"></div>
          </div>

          <div class="h-full w-[1193px]"></div>

          <div class="h-full w-[10px] flex flex-col">
            <div class="w-full h-1/6 bg-[#e40303]"></div>
            <div class="w-full h-1/6 bg-[#ff8c00]"></div>
            <div class="w-full h-1/6 bg-[#ffed00]"></div>
            <div class="w-full h-1/6 bg-[#008026]"></div>
            <div class="w-full h-1/6 bg-[#004cff]"></div>
            <div class="w-full h-1/6 bg-[#732982]"></div>
          </div>
        </div>

        <!-- Cam Footer -->
        {#if name != ""}
          <div class="h-[12%] w-full text-center bg-[#000000ee] flex flex-col justify-center">
            <p class="text-5xl text-white tracking-wide">{name}</p>
            <div class="flex w-full justify-center">
              {#if ico != ""}
                <img class="h-[2em] w-[2em] object-contain" src={ico} alt="" />
              {/if}
              <p class="text-2xl text-white tracking-wide">{social}</p>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</SplitRevealBox>