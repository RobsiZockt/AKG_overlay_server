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


<div class="flex w-full h-[177px] bg-[#222222] p-2">
<div class="flex border-2  w-full h-full">
    <img class="pr-1 pl-1" src={ico=="akg"?akg_logo:ico=="rz"?rz_logo:akg_logo} alt=""/>
    <div class="w-[4px] h-full bg-black"></div>
    {#if !end}
    <div class="flex flex-col h-full w-[310px] items-center justify-center">
    <span class="text-white text-2xl font-thin pb-1 pr-2">{(cd_text ?? "").toUpperCase()}</span>
<Countdown mode={cd_mode} time={time}></Countdown>
    </div>
    <div class="w-[4px] h-full bg-black"></div>
    {/if}
    <div class={textconf}>
        <span class="text-white text-7xl text-nowrap font-bold pb-1 pr-2">{toptext}</span>
        <div class="w-full h-[2px] bg-black"></div>
        <InfiniteScrollText content={scrolltext} speed={60}></InfiniteScrollText>
    </div>
    <div class="w-[4px] h-full bg-black"></div>
    {#if sponsor}
    <img class="pl-1" src={soloplan} alt=""/>
    {/if}
    {#if liga}
    <img class="p-[15px]" src={uniliga} alt=""/>
    {/if}
</div>
</div>
