<script>
  import { heros } from "$lib/stores/heros";
  import { onMount } from "svelte";
  import DropdownMenu from "../DropdownMenu.svelte";
    import Textfield from "./Textfield.svelte";
    export let id;
    export let filename;
    let team = null;

    onMount(()=>heros.load());

    async function fetchTeam(id) {
	    try {
    			const res = await fetch(`/api/team/${id}`);
      			const data = await res.json();
                team = JSON.parse(data);
    		} catch (err) {
      		console.error("Request failed:", err);
  			}
    }
    fetchTeam(id);
$: if(team !=null && team.id != id) fetchTeam(id);
    async function handleclick(op){
        if(op=="cancel")fetchTeam(id);
        if(op=="save"){
            try{
                const res = await fetch(`/api/team/${id}`, {
        			method: "PUT",
        			headers: {
          			"Content-Type": "application/json"
        			},
                    body: JSON.stringify(team)
      			});
      			const data = await res.json();4
            }catch(err){
                console.error(err);
            }
        }
        if(op=="new"){
            let tmpdat={"id": team.players.at(-1).id + 1,"name": "","main_id": "","role": "","extra": ""}
           team.players =[...team.players, tmpdat];
        }
    }
    async function deleteEntry(id) {
        let tmpdat= team.players;
        tmpdat.splice(id-1,1);
        let p_id = 1;
        for(const player of tmpdat){
            player.id = p_id;
            p_id++;
        }
        team.players = [...tmpdat];
    }


</script>

{#if team != null}
<div class="flex flex-col w-full h-full min-h-0">

    <!-- Fixed top: header + team info -->
    <div class="shrink-0 flex flex-col gap-2 pb-2">
        <div class="flex w-full justify-between items-center h-[56px] px-1">
            <span class="text-white text-2xl truncate">{filename}</span>
            <div class="flex w-[300px] gap-1">
                <button class="w-full h-[44px] text-white bg-red-700 rounded-lg" onclick={()=>handleclick("cancel")}>Cancel</button>
                <button class="w-full h-[44px] text-white bg-[#35a653] rounded-lg" onclick={()=>handleclick("save")}>Save</button>
            </div>
        </div>

        <div class="flex w-full items-center gap-2 pr-1">
            <Textfield fluid placeholdertxt="Team Name" height={50} bind:value={team.name}/>
            <Textfield fluid placeholdertxt="Team Short" height={50} bind:value={team.name_short}/>
            <Textfield fluid placeholdertxt="Team Logo url" height={50} bind:value={team.logo}/>
            <img class="h-[128px] w-[128px] shrink-0 object-contain" src={team.logo} alt=""/>
        </div>
    </div>

    <!-- Scrollable: players only -->
    <div class="flex flex-col flex-1 min-h-0 overflow-y-auto gap-1 pr-1 [scrollbar-width:thin] [scrollbar-color:#4a4d52_#2b2d30]">
        {#each team.players as player}
            <div class="w-full shrink-0 bg-[#282828] border border-black rounded-lg">
                <div class="flex items-center gap-2 m-2">
                    <Textfield fluid placeholdertxt="Spieler Name" height={50} bind:value={player.name}/>
                    <Textfield fluid placeholdertxt="Spieler extra info" height={50} bind:value={player.extra}/>
                    <Textfield fluid placeholdertxt="Spieler Roles" height={50} bind:value={player.role}/>
                    <DropdownMenu list={$heros} nulltext="Select a Hero" bind:value={player.main_id} width={180} height={50}/>
                    <div class="w-[80px] shrink-0">
                        {#if player.id > 5}
                            <button class="w-full h-[40px] text-white bg-red-700 rounded-lg" onclick={()=>deleteEntry(player.id)}>Delete</button>
                        {/if}
                    </div>
                </div>
            </div>
        {/each}

        {#if team.players.at(-1).id < 10}
            <button class="w-full h-[50px] shrink-0 bg-[#282828] border border-dashed border-black flex items-center justify-center rounded-lg" onclick={()=>handleclick("new")}>
                <span class="text-black text-4xl">+</span>
            </button>
        {/if}
    </div>
</div>
{/if}
