<script>
import Scaled from "$lib/assets/wrapper/Scaled.svelte";
import PredDisplay from "$lib/assets/Pred/pred_display.svelte";
  import { onMount } from "svelte";
  import OWFooter from "$lib/assets/ow/OW-Footer.svelte";
  import OWNav from "$lib/assets/ow/OW-Nav.svelte";
  import Title from "$lib/assets/ow/Title.svelte";
  import Notification from "$lib/assets/Pred/Notification.svelte";

let predictData;
let entries=[];
async function get_week_Pred() {
    try {
      const res = await fetch(`/api/next_week`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      predictData = await res.json();
      entries = predictData[0].results;
    } catch (err) {
      console.warn(err);
    }
  }

  onMount(()=>{get_week_Pred();  
  })


</script>

<svelte:head>
  <title>OW Uniliga Prediction - Next Week Overview</title>
</svelte:head>

<div class="w-full h-dvh bg-[#1e1e1e] flex flex-col overflow-x-hidden overflow-y-auto">

<div class="mb-16 flex flex-col items-center">
<OWNav current="next"></OWNav>
<div>
  <div class="w-full flex flex-col items-center justify-center">
  <Title title="Next Week Prediction" version="v0.5"></Title>
  <Notification type="critical warning" color="red" text="Host Server is experiencing Problems, Server might be unavailable or slow "/>
  </div>  

  <!---->
</div>
<div class="bg-[#1e1e1e] flex flex-col items-center justify-center w-full max-w-[1330px]">
  {#each predictData as stage}
  <div class="w-full py-6">
      <span class="font-[Cascadia Mono] text-white text-3xl drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)] whitespace-pre font-mono p-2 underline">{stage.stage}</span>
  </div>
      {#if stage.results.length!=0}
      <div class="grid w-full grid-cols-3 gap-4">
          {#each stage.results as entry }
              <Scaled>
              <!-- your existing content, unchanged -->
              <div class="h-[500px] w-[800px]">
                  <PredDisplay predData={entry}/>
              </div>
              </Scaled>
          {/each}
      </div>
      {/if}
  {/each}
  </div>
<OWFooter></OWFooter>
</div>
</div>