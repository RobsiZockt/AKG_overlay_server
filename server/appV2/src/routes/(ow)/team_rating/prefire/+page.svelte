<script>
  

// @ts-nocheck

import ListComponent from "$lib/assets/rating_overview/ListComponent.svelte";
  import TeamDetails from "$lib/assets/rating_overview/TeamDetails.svelte";
  import TekButton from "$lib/assets/rating_overview/TekButton.svelte";
  import TutorialOverlay from "$lib/assets/rating_overview/TutorialOverlay.svelte";
  import BoxText from "$lib/assets/wrapper/BoxText.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import Title from "$lib/assets/ow/Title.svelte";
  import OWNav from "$lib/assets/ow/OW-Nav.svelte";
  import OWFooter from "$lib/assets/ow/OW-Footer.svelte";
  import Notification from "$lib/assets/Pred/Notification.svelte";


let data = $state();
let { updatedAt } = $props();
let formatedData = $state(); 
let openIndex = $state(-1);
let openOverlay = $state(false);
let leastGames = $state(Infinity);

    async function getData() {
    try {
      const res = await fetch(`/api/pred/power_rating/pf`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const nr_data = await res.json();

      data = nr_data.map((entry, index) => ({...entry,rank: index + 1}));

      data.forEach(dat => {
        if(Number(dat.games)<leastGames) leastGames = Number(dat.games);
      });

    } catch (err) {
      console.warn(err);
    }
  }

      async function getTS() {
    try {
      const res = await fetch(`/api/pred/getTimestamp/prefire_clone`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const dat = await res.json();
      updatedAt = dat[0];

    } catch (err) {
      console.warn(err);
    }
  }

  const date = $derived(new Date(updatedAt));
  const isValid = $derived(!isNaN(date.getTime()));

  const formatted = $derived(
    isValid
      ? new Intl.DateTimeFormat('de-DE', {
          dateStyle: 'medium',
          timeStyle: 'short'
        }).format(date)
      : null
  );




function formatObjects(objects) {
    const keys = Object.keys(objects[0]);

    const maxLengths = Object.fromEntries(
        keys.map(key => [
            key,
            Math.max(...objects.map(obj => String(obj[key]).length))
        ])
    );

    return objects.map(obj => {
        const formatted = {};

        for (const key of keys) {
            const value = String(obj[key]);

            formatted[key] = value.padEnd(maxLengths[key], " ");
        }

        return formatted;
    });
}

  let updateData = async (newData) => {
    sec_season =newData;
    openIndex = null;
      await getData(); await getTS();
    data = [{name:"Team",rating:"Rating",rd:"RD",games:"Games",id:"0",rank:"Rank"},...data]
    formatedData = formatObjects(data);
  }

  function showOverlay(){
    openOverlay=true;
  }

  onMount(async()=>{ await getData(); await getTS();
    data = [{name:"Team",rating:"Rating",rd:"RD",games:"Games",id:"0",rank:"Rank"},...data];
    formatedData = formatObjects(data);
  })
</script>

<svelte:head>
  <title>OW Uniliga Rating - by RZ</title>
</svelte:head>

<TutorialOverlay bind:open={openOverlay}/>




<div class="w-full bg-[#1e1e1e] overflow-x-hidden overflow-y-auto">

  <div class=" w-full h-dvh flex flex-col">
  <!-- Top nav -->
   <OWNav current=""/>

  <!-- Main content: fills the remaining height -->
  <div class="w-full flex-1 min-h-0 flex flex-col items-center">
    <!-- Header -->
    <div class="w-full shrink-0 flex flex-col items-center justify-center pb-4 2xl:pb-12 mt-2 2xl:mt-4 gap-2 2xl:gap-3 px-4">
      <Title title="Funny Team Power Rating" version="v1.0"/>
      <div class="flex items-center gap-2 font-mono text-sm text-amber-300 bg-amber-400/10 border border-amber-400/40 rounded px-3 py-1">
        <span class="font-bold tracking-widest">PREFIRE</span>
        <span class="text-amber-200/70">– Rating may change</span>
        {#if formatted}
        <span class="text-amber-200/70">|</span>
        <span class="text-amber-200/70">
          Stand: <time datetime={date.toISOString()}>{formatted}</time>
        </span>
      {/if}
      </div>
      <Notification type="warning" color="red" text="Moving to new Server, expected downtime 29.11.26 22:30-00:00 CET, move will wait for TULOW"/>
      {#if leastGames < 10}
        <Notification type="critical warning" color="red" text="Host Server is experiencing Problems, Server might be unavailable or slow "/>
      {/if}
    </div>

    <!-- List: takes the remaining height, scrolls internally -->
      <div class="w-full flex-1 min-h-[300px] flex justify-center pt-4 px-4 pb-4">
        <div class="w-full max-w-[1330px] h-full overflow-y-auto">
          {#each formatedData as split_data, index}
            <div class="w-full h-10" onclick={() => { index === 0 ?null:openIndex = (openIndex === index ? null : index) }}>
              <ListComponent index={index} data={split_data} open={openIndex === index}></ListComponent>
            </div>
            {#if openIndex === index}
              <TeamDetails teamid={split_data.id} season={"prefire_clone"} />
            {/if}
          {/each}
        </div>
      </div>
    </div>
  </div>
  <OWFooter></OWFooter>
</div>