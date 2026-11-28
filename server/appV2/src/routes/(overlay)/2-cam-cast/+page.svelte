<script>
 import Facecam from "$lib/assets/Facecam.svelte";
 import { casters } from "$lib/stores/casters";
  import { onMount } from "svelte";
  let trig=false;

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

 let cast1={name:"",social:"",social_ico: ""};
 
 let cast2={name:"",social:"",social_ico: ""};
$: console.log(cast1);
 $: if($casters.length){
    cast1 = $casters[0];
    cast2 = $casters[1];
 }

 
 
</script>

<div class="h-[100vh] w-full p-10 flex items-center justify-center bg-transparent">
    <Facecam name={cast1.name} social={cast1.social} img="" trigger={trig} ico={cast1.social_ico}></Facecam> 
<!--SPACER-->
<div class="w-[2%] h-full"></div>
    <Facecam name={cast2.name} social={cast2.social} img="" trigger={trig} ico={cast2.social_ico}></Facecam>
</div>