<script>
  

// @ts-nocheck

import ListComponent from "$lib/assets/rating_overview/ListComponent.svelte";
  import TeamDetails from "$lib/assets/rating_overview/TeamDetails.svelte";
  import TekButton from "$lib/assets/rating_overview/TekButton.svelte";
  import TutorialOverlay from "$lib/assets/rating_overview/TutorialOverlay.svelte";
  import BoxText from "$lib/assets/wrapper/BoxText.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import PrefireRedirect from "$lib/assets/rating_overview/Prefire_redirect.svelte";
  import Notification from "$lib/assets/Pred/Notification.svelte";
  import Title from "$lib/assets/ow/Title.svelte";
  import OWNav from "$lib/assets/ow/OW-Nav.svelte";
  import OWFooter from "$lib/assets/ow/OW-Footer.svelte";
  import NotificationBar from "$lib/assets/ow/NotificationBar.svelte";
  import DropdownMenu from "$lib/assets/DropdownMenu.svelte";

let sec_season = $state("wise_26");
let data = $state()
let formatedData = $state();
let openIndex = $state(-1);
let openOverlay = $state(false);
let openRedirect = $state(false);
let leastGames = $state(Infinity);
let maps = $state();
let selec_map = $state(18);

const now = new Date();
const showRD = now.getDay() === 0 && now.getHours() >= 18 && now.getHours() < 23;
if(showRD) openRedirect = true;

    async function getData() {
    try {
      const res = await fetch(`/api/pred/power_rating/${sec_season}/${maps[selec_map-1]}`, {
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


   async function getLists() {
    try {
      const res1 = await fetch(`/api/pred/maplist`, {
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
      
    } catch (err) {
      console.warn(err);
    }
  }

function formatObjects(objects, skipKeys = ['map_games', 'map_dev']) {
    if (!objects.length) return objects;

    const keys = Object.keys(objects[0]).filter(k => !skipKeys.includes(k));

    const maxLengths = Object.fromEntries(
        keys.map(key => [
            key,
            Math.max(...objects.map(obj => String(obj[key]).length))
        ])
    );

    return objects.map(obj => {
        const formatted = { ...obj }; // skipped keys keep their original value

        for (const key of keys) {
            formatted[key] = String(obj[key]).padEnd(maxLengths[key], " ");
        }

        return formatted;
    });
}

$effect(()=>{
  selec_map;
 updateData(sec_season);
})

  let updateData = async (newData) => {
    sec_season =newData;
    openIndex = null;
      await getData();
    data = [{name:"Team",rating:"Rating",rd:"RD",games:"Games",id:"0",rank:"Rank",map_dev:null,map_games:null},...data]
    formatedData = formatObjects(data);
    console.log(formatedData);
  }

  function showOverlay(){
    openOverlay=true;
  }

  onMount(async()=>{ await getLists(); await getData(); 
    data = [{name:"Team",rating:"Rating",rd:"RD",games:"Games",id:"0",rank:"Rank",map_dev:null,map_games:null},...data];
    formatedData = formatObjects(data);
  })
</script>

<svelte:head>
  <title>OW Uniliga Rating - by RZ</title>
</svelte:head>

<PrefireRedirect bind:open={openRedirect} url="https://ow.robsizockt.de/team_rating/prefire"/>

<TutorialOverlay bind:open={openOverlay}/>

<div class="w-full bg-[#1e1e1e] overflow-x-hidden overflow-y-auto">

  <div class=" w-full h-dvh flex flex-col">
    <!-- Top nav -->
     <OWNav current="rating"/>

    <!-- Main content: fills the remaining height -->
    <div class="w-full flex-1 min-h-0 flex flex-col items-center">
      <!-- Header -->
      <div class="w-full shrink-0 flex flex-col items-center justify-center pb-4 2xl:pb-8 mt-2 2xl:mt-4 gap-2 2xl:gap-3 px-4">
        <Title title="Funny Team Power Rating" version="v1.0"/>
        {#if leastGames < 10}
        <Notification type="warning" color="yellow" text="Upcoming Rating recalculation, check patchnotes for more information"/>
        {/if}
        <NotificationBar/>
      </div>

      <!-- Control row: same width/padding as the table -->
      <div class="w-full shrink-0 flex justify-center px-4">
        <div class="@container w-full max-w-[1330px]">
          <div class="grid grid-cols-[1fr_auto_1fr] items-center">

            <!-- Dropdown: left, hidden when the row is too narrow -->
            <div class="relative z-10 hidden @4xl:flex justify-start">
              <DropdownMenu height={40} list={maps} nulltext="Map auswahl" bind:value={selec_map} mode="alt" width={200} />
            </div>

            <!-- Tab buttons: always centered -->
            <div class="flex justify-center">
              <TekButton current_tab={updateData}></TekButton>
            </div>

            <!-- Empty third column keeps the buttons centered -->
            <div></div>

          </div>
        </div>
      </div>

      <!-- List: takes the remaining height, scrolls internally -->
      <div class="w-full flex-1 min-h-[300px] flex justify-center pt-4 px-4 pb-4">
        <div class="w-full max-w-[1330px] h-full overflow-y-auto">
          {#each formatedData as split_data, index}
            <div class="w-full h-10" onclick={() => { index === 0 ?null:openIndex = (openIndex === index ? null : index) }}>
              <ListComponent index={index} data={split_data} open={openIndex === index}></ListComponent>
            </div>
            {#if openIndex === index}
              <TeamDetails teamid={split_data.id} season={sec_season} />
            {/if}
          {/each}
        </div>
      </div>
    </div>
  </div>
<OWFooter></OWFooter>
</div>