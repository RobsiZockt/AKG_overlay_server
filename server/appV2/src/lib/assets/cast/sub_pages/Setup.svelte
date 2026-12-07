<script>
  import DropdownMenu from "$lib/assets/DropdownMenu.svelte";
  import { casters } from "$lib/stores/casters";
  import { interview } from "$lib/stores/interview";
  import { teamdata } from "$lib/stores/TeamData";
  import { stream_config_static } from "$lib/stores/stream_config";
  import { streamConfData } from "$lib/stores/streamConfData";
  import { onMount, settled } from "svelte";
  import Textfield from "../Textfield.svelte";
  import TimeField from "../TimeField.svelte";
  import SetupCard from "../SetupCard.svelte";
  import MappoolEdit from "../Rulesets/MappoolEdit.svelte";
  import GameModeEdit from "../Rulesets/GameModeEdit.svelte";
  import BanRulesEdit from "../Rulesets/BanRulesEdit.svelte";



    onMount(()=> {teamdata.load();casters.load();stream_config_static.load();interview.load()});
		let casters_local=$state([]);
    let first_team = $state(0);
    let second_team = $state(0);
    let delaytime= $state("s");
    let pausetime = $state("");
    let toptxt = $state("");
    let bottxt = $state("");
    let starttime = $state(["",""]);
    let interview_local = $state({name:"",team:"",role:"",team_img:""});

    async function setSTconf(target) {
      let data={};

      if(target=="starttime"){
        data={"starttime":`${starttime[0]}:${starttime[1]}`};
      } else if(target=="preptime"){
        data={"preptime":delaytime};
      } else if(target=="pausetime"){
        data={"pausetime":pausetime};
      } else if(target=="bottext"){
        let tmp = bottxt.split("\"");
        tmp = tmp.filter(str=>str.trim()!=="");
        data={"inf_txt":tmp};
      } else if(target=="toptext"){
        data={"override_top":toptxt};
      }
      else{return;}
      try{
      const res = await fetch(`/api/stconf/update`, {
            method: "PUT",
						headers: { "Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
				const rec = await res.json();
      } catch (err){
        console.warn(err);
      }
    }

		async function setTeam(target,id) {
      if(id==0) return;
			try{
					const res = await fetch(`/api/stconf/set/${target}/${id}`, {
            method: "POST",
						headers: { "Content-Type": "application/json"}
        });
				const rec = await res.json();
			} catch (err){
				console.warn(err);
			}
		}

		async function saveCaster(id) {
			try{
				let data = casters_local[id];
				const res = await fetch(`/api/caster/${id+1}`, {
            method: "PUT",
						headers: { "Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
				const rec = await res.json();
			} catch (err){
				console.warn(err);
			}
		}

    async function saveInterview() {
      			try{
				let data = interview_local;
				const res = await fetch(`/api/interview`, {
            method: "POST",
						headers: { "Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
				const rec = await res.json();
        console.log(rec);
			} catch (err){
				console.warn(err);
			}
    }

async function reset() {
  	try{
				const res = await fetch(`/api/api/new_matchup`, {
            method: "POST",
						headers: { "Content-Type": "application/json"},
        });
				const rec = await res.json();
			} catch (err){
				console.warn(err);
			}
}

async function delete_last() {
    	try{
				const res = await fetch(`/api/played_maps/deletelast`, {
            method: "POST",
						headers: { "Content-Type": "application/json"},
        });
				const rec = await res.json();
			} catch (err){
				console.warn(err);
			}
}

async function recalc() {
  	try{
				const res = await fetch(`/api/api/matchup?op=calc`, {
            method: "PUT",
						headers: { "Content-Type": "application/json"}
        });
				const rec = await res.json();
			} catch (err){
				console.warn(err);
			}  
}
  $effect(()=>{interview_local = $interview});
	$effect(()=>{ casters_local = $casters;});
	$effect(()=>{setTeam("first_team",first_team)});
  $effect(()=>{setTeam("second_team",second_team)});;
  $effect(()=>{ if($stream_config_static.starttime==null) return;
    let tmp = "";
  tmp =  $stream_config_static.starttime;
    starttime= tmp.split(":");
  })
  $effect(()=>{
    if($stream_config_static.preptime == null) return;
    delaytime = $stream_config_static.preptime;
  })
   $effect(()=>{
    if($stream_config_static.pausetime == null) return;
    pausetime = $stream_config_static.pausetime;
  })
  $effect(()=>{
    if($streamConfData.inf_txt==null) return;
    let tmp = [""];
    tmp = $streamConfData.inf_txt;
    console.log(typeof tmp);
    let txt = tmp.filter(str=>str!=="").map(str=>`"${str}"`).join("");
    bottxt = txt;
  })
</script>

<div class="w-full h-full min-h-0 overflow-y-auto p-4 [scrollbar-width:thin] [scrollbar-color:#4a4d52_#2b2d30]">
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 max-w-[1600px] mx-auto">

    <SetupCard title="Select Teams">
      <div class="flex gap-3">
        <DropdownMenu fluid list={$teamdata} bind:value={first_team} nulltext="First named team" />
        <DropdownMenu fluid list={$teamdata} bind:value={second_team} nulltext="Second named team" />
      </div>
    </SetupCard>

    <SetupCard title="Timer Setup">
      <div class="flex flex-wrap items-center gap-x-6 gap-y-3 text-zinc-300">
        <div class="flex items-center gap-2">
          <span>Start Time</span>
          <TimeField bind:hours={starttime[0]} bind:minutes={starttime[1]} onBlur={()=>setSTconf("starttime")} />
        </div>
        <div class="flex items-center gap-2">
          <span>Prep Time</span>
          <TimeField hours="00" bind:minutes={delaytime} onBlur={()=>setSTconf("preptime")} />
        </div>
        <div class="flex items-center gap-2">
          <span>Pause Time</span>
          <TimeField hours="00" bind:minutes={pausetime} onBlur={()=>setSTconf("pausetime")} />
        </div>
      </div>
    </SetupCard>

    <SetupCard title="Caster Setup" class="xl:col-span-2">
      {#if $casters != null}
        <div class="flex flex-col gap-3">
          {#each casters_local as caster}
            <div class="flex items-center gap-2">
              <span class="w-[70px] shrink-0 text-zinc-300">Caster</span>
              <Textfield fluid placeholdertxt="Name" bind:value={caster.name} onBlur={()=>saveCaster(caster.id - 1)} />
              <Textfield fluid placeholdertxt="Social name" bind:value={caster.social} onBlur={()=>saveCaster(caster.id - 1)} />
              <Textfield fluid placeholdertxt="Social ico" bind:value={caster.social_ico} onBlur={()=>saveCaster(caster.id - 1)} />
            </div>
          {/each}
        </div>
      {/if}
    </SetupCard>

    <SetupCard title="Interview">
      {#if $interview != null}
        <div class="flex gap-2">
          <Textfield fluid placeholdertxt="Name" bind:value={interview_local.name} onBlur={()=>saveInterview()} />
          <Textfield placeholdertxt="Team" width={120} bind:value={interview_local.team} onBlur={()=>saveInterview()} />
          <Textfield placeholdertxt="Role" width={120} bind:value={interview_local.role} onBlur={()=>saveInterview()} />
          <Textfield placeholdertxt="Team ico" width={120} bind:value={interview_local.team_img} onBlur={()=>saveInterview()} />
        </div>
      {/if}
    </SetupCard>

    <SetupCard title="Footer Texts">
      <div class="flex flex-col gap-2">
        <div class="flex">
          <Textfield fluid placeholdertxt="TOP TEXT (OVERRIDE)" bind:value={toptxt} onBlur={()=>setSTconf("toptext")} />
        </div>
        <div class="flex">
          <Textfield fluid placeholdertxt="Bottom text" bind:value={bottxt} onBlur={()=>setSTconf("bottext")} />
        </div>
      </div>
    </SetupCard>

    <SetupCard title="Ruleset (very WIP)">
      <div class="flex gap-2 grid grid-cols-2">
        <MappoolEdit></MappoolEdit>
        <GameModeEdit></GameModeEdit>
        <BanRulesEdit></BanRulesEdit>
          <p class="text-zinc-400">The Ruleset system will come soon™</p>
      </div>
    </SetupCard>

    <SetupCard title="Functions">
      <button class="w-[220px] h-[44px] text-zinc-300 rounded-lg bg-red-700" onclick={()=>reset()}>
        RESET PLAYED MAPS
      </button>
      <button class="w-[220px] h-[44px] text-zinc-300 rounded-lg bg-red-700" onclick={()=>delete_last()}>
        DELETE LAST MAP
      </button>
      <button class="w-[220px] h-[44px] text-zinc-300 rounded-lg bg-freen-700" onclick={()=>recalc()}>
        RECALC
      </button>
    </SetupCard>

  </div>
</div>