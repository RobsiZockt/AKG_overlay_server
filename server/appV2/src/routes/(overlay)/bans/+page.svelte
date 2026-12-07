<script lang="ts">
  import Facecam from '$lib/assets/Facecam.svelte';
  import { casters } from '$lib/stores/casters';
  import FooterBar from '$lib/assets/FooterBar.svelte';
  import { playedMaps } from '$lib/stores/playedMapsUpdate';
  import { onMount } from 'svelte';

  let entries = $derived(
    Object.entries($playedMaps ?? {})
      .map(([key, value]) => ({ id: Number(key), ...value }))
      .sort((a, b) => a.id - b.id)
  );

  let latest = $derived(entries.at(-1));

  let cast1=$state({name:"",social:"",social_ico: ""});
  let cast2=$state({name:"",social:"",social_ico: ""});

  $effect(()=>{if($casters.length){
      cast1 = $casters[0];
      cast2 = $casters[1];
  }})

  const sides = $derived([
    {
      key: 'blue',
      color: '#00a2d9',
      img: latest?.ban_blue_full ?? '',
      name: latest?.ban_blue_name ?? '',
      type: latest?.ban_blue_type ?? ''
    },
    {
      key: 'red',
      color: '#ca4b5d',
      img: latest?.ban_red_full ?? '',
      name: latest?.ban_red_name ?? '',
      type: latest?.ban_red_type ?? ''
    }
  ]);



    let trig=$state(false);
    onMount(()=>{casters.load();
        document.addEventListener("visibilitychange",()=>{
        if(!document.hidden){
          casters.refresh();
          if($casters.length){
            cast1 = $casters[0];
            cast2 = $casters[1];
          }
          trig=true;
        }
        else if (document.hidden){
          trig=false;
        };

    })
    });

</script>

<div class="flex h-[1100px] w-[2560px] items-center justify-center gap-[120px]">
  <div class=" flex flex-col">
    <Facecam name={cast1.name} social={cast1.social} ico={cast1.social_ico} trigger={trig} size="s"></Facecam>
    <div class="h-[30px]"></div>
    <Facecam name={cast2.name} social={cast2.social} ico={cast2.social_ico} trigger={trig} size="s"></Facecam>
  </div>
  {#each sides as s (s.key)}
    <!-- outer = gradient frame (3px), drop-shadow lives here -->
    <div
      class="h-[860px] w-[640px] p-[3px] drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
      style="background: linear-gradient(to bottom, {s.color} 0%, {s.color}66 45%, rgba(255,255,255,0.25) 100%);"
    >
      <!-- inner card -->
      <div class="relative h-full w-full overflow-hidden bg-[#0a0a0a] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.8)]">

        <!-- radial team glow behind the hero -->
        <div
          class="absolute inset-0"
          style="background: radial-gradient(ellipse 80% 60% at 50% 70%, {s.color}73 0%, {s.color}1f 55%, transparent 80%);"
        ></div>

        <!-- 24° stripe texture --> 
        <div
          class="absolute inset-0 opacity-[0.07]"
          style="background: repeating-linear-gradient(66deg, #fff 0 2px, transparent 2px 28px);"
        ></div>
    
        <!-- top team-color wash -->
        <div
          class="absolute inset-x-0 top-0 h-[220px]"
          style="background: linear-gradient(to bottom, {s.color}59, transparent);"
        ></div>

        {#if s.img}
          <img
            src={s.img}
            alt={s.name}
            class="absolute inset-0 h-full w-full object-cover object-top"
            style="filter: drop-shadow(0 0 18px {s.color}99) drop-shadow(0 6px 10px rgba(0,0,0,0.7));"
          />
        {:else}
          <div
            class="absolute inset-0 flex items-center justify-center font-[teko] text-[64px] uppercase tracking-wide text-gray-500"
          >
            <span class="translate-y-[0.1em]">No Pic</span>
          </div>
        {/if}

        <!-- bottom vignette so the footer blends in -->
        <div class="absolute inset-x-0 bottom-0 h-[260px] bg-gradient-to-t from-black/85 to-transparent"></div>

        <!-- top accent bar, shorter than the card for a "tab" feel -->
        <div class="absolute left-0 top-0 h-[6px] w-[45%]" style="background: {s.color};"></div>

        {#if s.name}
          <div class="absolute inset-x-0 bottom-0">
            <FooterBar Map_name={s.name} Map_type={s.type} />
          </div>
        {/if}
      </div>
    </div>
  {/each}
</div>