
<!-- <style>
  .iframe-container {
    height: 100vh; /* or any parent height */
  }
  iframe {
    width: 100%;
    height: 100%;
    border: none;
  }
</style>
<div class="iframe-container">
<iframe 
  src="https://www.youtube.com/embed/ODKTITUPusM?autoplay=1&mute=0&controls=0&rel=0&iv_load_policy=3" 
  title="YouTube video player" 
  style="border: none; pointer-events: none;" 
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" 
  allowfullscreen>
</iframe>
</div> -->

<script>
  import ManualPrediction from "$lib/assets/rating_overview/manual_prediction.svelte";
  import DropdownMenu from "$lib/assets/DropdownMenu.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import Title from "$lib/assets/ow/Title.svelte";
  import OWNav from "$lib/assets/ow/OW-Nav.svelte";
  import OWFooter from "$lib/assets/ow/OW-Footer.svelte";
  import TeamCompare from "$lib/assets/ow/TeamCompare.svelte";
  import Notification from "$lib/assets/Pred/Notification.svelte";

  let maps = $state();
  let teams = $state();
  let matchdata= $state({});

  let selec_t1= $state(0);
  let selec_t2= $state(0);
  let selec_map= $state(0);

  async function getLists() {
    try {
      const res1 = await fetch(`/api/pred/maplist`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const res2 = await fetch(`/api/pred/teamlist`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      let dat1 = await res1.json();
      let aDat1 = [];
      dat1.forEach(dat => {
        if(Object.values(dat)[0]!=null)
        aDat1.push(Object.values(dat)[0]);
        if(Object.values(dat)[0]==null)
        aDat1.push("Overall");
      });
      maps = aDat1;
      
      let dat2 = await res2.json();
      let aDat2 = [];
      dat2.forEach(dat =>{
        aDat2.push(Object.values(dat)[0]);
      });
      teams=aDat2;
    } catch (err) {
      console.warn(err);
    }
  }


onMount(()=>{getLists();});


</script>


<svelte:head>
  <title>OW Uniliga Prediction - by RZ</title>
</svelte:head>

<div class="min-h-screen bg-[#1e1e1e] flex flex-col">
  <OWNav current="prediction" />

  <main class="flex-1 flex flex-col items-center justify-center gap-6 p-6">
    <Title title="Funny Prediction System" version="v1.0" />
    <Notification type="critical warning" color="red" text="Host Server is experiencing Problems, Server might be unavailable or slow "/>

    {#if maps != undefined && teams != undefined}
      <!-- headings and dropdowns share the same 3 columns, so they always line up -->
      <div
        class="grid grid-cols-[repeat(3,200px)] gap-x-5 gap-y-2 justify-center
               [&>span]:font-[teko] [&>span]:text-white [&>span]:text-5xl
               [&>span]:drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]"
      >
        <span>Team 1:</span>
        <span>Map</span>
        <span>Team 2:</span>

        <DropdownMenu list={teams} nulltext="Team 1" bind:value={selec_t1} mode="alt" width={200} />
        <DropdownMenu list={maps} nulltext="Map auswahl" bind:value={selec_map} mode="alt" width={200} />
        <DropdownMenu list={teams} nulltext="Team 2" bind:value={selec_t2} mode="alt" width={200} />
      </div>

      <div class="w-[800px] h-[500px]">
        <ManualPrediction
          team1={teams[selec_t1 - 1]}
          team2={teams[selec_t2 - 1]}
          select_map={maps[selec_map - 1]}
          sharedata={(d) => (matchdata = d)}
        />
      </div>

      
        <TeamCompare match={matchdata} />
      
    {/if}
  </main>

  <OWFooter />
</div>