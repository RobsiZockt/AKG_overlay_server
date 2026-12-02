<script>
  import Countdown from "$lib/assets/Countdown.svelte";
  import InfiniteScrollText from "$lib/assets/InfiniteScrollText.svelte";
  import rz_logo from "$lib/assets/logos/RobsiZockt.png"
import akg_logo from "$lib/assets/logos/akgaming_logo.png"
import soloplan from "$lib/assets/logos/soloplan-square.svg"
import uniliga from "$lib/assets/logos/Uniliga-TeilnehmerLogo-weiss.png"
import { rot_text } from "$lib/stores/rottext";
  import { onDestroy, onMount } from "svelte";

  let {cd_mode ="", cd_text="", scrolltext=[],time="", sponsor=true, ico="", override="" ,liga=true}=$props();

  let toptext=$state("BUILDING DELAY");
let end = $state(false);

let textconf = $state("w-[1700px] flex flex-col");
let rot_text_cache = $derived($rot_text);

onMount(()=>rot_text.load());

if(cd_mode=="end"){
end = true;
toptext="STREAM ENDE";
if(sponsor==false || liga==false){
    textconf="w-[2180px] flex flex-col";
}else{
textconf="w-[2010px] flex flex-col";
}
}
if(sponsor==false && cd_mode!="end"){
    textconf="w-[1910px] flex flex-col";
}
if(liga==false && cd_mode!="end"){
    textconf="w-[1910px] flex flex-col";
}

function rmdtxt() {
    if (!Array.isArray(rot_text_cache) || rot_text_cache.length === 0) {
        return;
    }

    const n = Math.floor(Math.random() * rot_text_cache.length);
    const selectedText = rot_text_cache[n];

    if (typeof selectedText !== "string") {
        return;
    }

    toptext = selectedText.toUpperCase();
    rot_text_cache.splice(n, 1);

    if (rot_text_cache.length < 5) {
        rot_text_cache = [...$rot_text];
    }
}

let rotate = setInterval(rmdtxt,13000);
$effect(()=>{
    clearInterval(rotate);
    if(override.trim()!=""){
        toptext = override.toUpperCase();
    }else if(end !=true){
        rotate = setInterval(rmdtxt,13000);
    }
})


if(end==true) clearInterval(rotate);
onDestroy(()=>clearInterval(rotate));

</script>


<div class="footer flex w-full h-[177px] bg-[#0a0a0add] shadow-[inset_0_6px_0_0_rgba(255,255,255,0.3)] overflow-hidden">

  <!-- Logo plate -->
  <div class="plate_right has-left-block flex items-center justify-center w-[330px] shrink-0 bg-[#000000ee] pl-[40px] pr-[90px] py-4">
    <img class="h-full w-full object-contain"
         src={ico=="akg"?akg_logo:ico=="rz"?rz_logo:akg_logo} alt=""/>
  </div>

  <!-- Countdown plate -->
  {#if !end}
  <div class="plate has-solo-block -ml-[70px] flex flex-col items-center justify-center w-[440px] shrink-0 bg-[#000000ee] px-[100px]">
    <span class="font-[teko] uppercase tracking-wide leading-[1.1] translate-y-[0.1em] text-[34px] text-gray-300 drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">
      {(cd_text ?? "").toUpperCase()}
    </span>
    <div class="font-[teko] text-white text-[80px] leading-[1.1] translate-y-[0.1em]">
      <Countdown mode={cd_mode} time={time}></Countdown>
    </div>
  </div>
  {/if}

  <!-- Main text plate -->
    <div class="plate -ml-[70px] flex flex-col flex-1 min-w-0 justify-center bg-[#000000ee]">
        <span class="px-[100px] font-[teko] uppercase tracking-wide leading-[1.1] translate-y-[0.1em] text-[104px] text-white text-nowrap drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">
            {toptext}
        </span>

        <!-- fading divider -->
        <div class="w-full h-[2px] my-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

        <!-- full-width scroll row, soft fade at both ends -->
        <div class="fade font-[teko] uppercase tracking-wide text-[44px] text-gray-300">
            <InfiniteScrollText content={scrolltext} speed={60}></InfiniteScrollText>
        </div>
    </div>

  <!-- Sponsor / Liga plate -->
  {#if sponsor || liga}
  <div class="plate_left has-solo-block -ml-[70px] flex items-center gap-6 shrink-0 bg-[#000000ee] pl-[100px] pr-[40px] py-4">
    {#if sponsor}
    <div class="solo_wrap">
      <img class="h-full w-full object-contain" src={soloplan} alt=""/>
    </div>
    {/if}
    {#if liga}<img class="h-full object-contain" src={uniliga} alt=""/>{/if}
  </div>
  {/if}
</div>

<style>
  .plate {
    clip-path: polygon(79px 0, 100% 0, calc(100% - 79px) 100%, 0 100%);
  }
  .plate_right{
    clip-path: polygon(0 0, 100% 0, calc(100% - 79px) 100%, 0 100%);
  }
  .plate_left{
    clip-path: polygon(79px 0, 100% 0, 100% 100%, 0 100%);
  }
  .fade {
    -webkit-mask-image: linear-gradient(to right, transparent 0, black 140px, black calc(100% - 140px), transparent 100%);
    mask-image: linear-gradient(to right, transparent 0, black 140px, black calc(100% - 140px), transparent 100%);
  }
  .solo_wrap {
    position: relative;
    height: 100%;
    aspect-ratio: 69.54 / 59;
    flex-shrink: 0;
  }
.has-solo-block {
  position: relative;
}

.has-solo-block::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 57%;
  height: 16px;
  background: #212121;
  clip-path: polygon(
    7px 0,
    100% 0,
    calc(100% - 7px) 100%,
    0 100%
  );
  pointer-events: none;
  z-index: 1;
}


.has-left-block {
  position: relative;
}

.has-left-block::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 32%;
  height: 16px;
  background: #212121;
  clip-path: polygon(
    0 0,
    100% 0,
    calc(100% - 7px) 100%,
    0 100%
  );
  pointer-events: none;
  z-index: 1;
}
  
</style>