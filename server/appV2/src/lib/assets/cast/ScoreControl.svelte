<script>
    import { playedMaps } from "$lib/stores/playedMapsUpdate";
		import { matchupData } from '$lib/stores/matchupData';
    import Button from "../Button.svelte";
  	import Score from "../map_display/Score.svelte";
		import arrow_right from "../img/arrow_right.svg";
		import arrow_left from "../img/arrow_left.svg";
		import switch_arrow from "../img/switch_arrow.svg";

let latest = $state(1);
let curr_map = $state(1);
let {selected_map} =$props();

let maps = $derived($playedMaps);

let entries = $derived(
  Object.entries(maps ?? {})
    .map(([key, value]) => ({
      id: Number(key),
      ...value
    }))
    .sort((a, b) => a.id - b.id)
);

$effect(() => {
  if (latest !== entries?.length) {
    latest = entries?.length;
    curr_map = entries?.length;
	selected_map(curr_map);
  }
});
	const btn =
  "flex items-center justify-center h-10 min-w-14 px-4 bg-white/10 hover:bg-white/15 active:bg-white/20 border border-white/25 shadow-xl font-mono text-xl text-gray-100 transition-colors cursor-pointer select-none !h-8";

async function changeScore(team, op) {
  try {
    await fetch(`/api/api/played_maps/${curr_map}/${team}/${op}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("Request failed:", err);
  }
}


async function handleClick(tag) {
		if(tag=="positiv") curr_map++;
		if(tag=="negativ") curr_map>1? curr_map-- : curr_map=1;
		if(tag=="new") {
			try {
      			const res = await fetch("/api/api/played_maps/new", {
        			method: "POST",
        			headers: {
          			"Content-Type": "application/json"
        			}
      			});
      			const data = await res.json();
    		} catch (err) {
      		console.error("Request failed:", err);
  			}
		}
		if(tag=="swap"){
			try {
    			const res = await fetch(`/api/api/matchup?op=swap`, {
      				method: "PUT",
      				headers: {
        				"Content-Type": "application/json",
      				},
    			});
      			const data = await res.json();
    		} catch (err) {
      		console.error("Request failed:", err);
  			}
		}

		selected_map(curr_map-1);

	}

</script>

{#if entries?.length == 0}
  <p>Loading…</p>
{:else if entries?.length != 0}
<!-- CHANGED: grid-rows-1 + overflow-hidden -->
<div class="grid grid-cols-[1fr_auto_1fr] grid-rows-1 w-[956px] h-[148px] pl-1 overflow-hidden">

	<!-- LEFT COLUMN: added min-h-0, smaller arrow (w-[50px], no py-2), leading-none on text -->
	<div class="flex flex-col min-w-0 min-h-0 items-start justify-end h-full">
		<button onclick={()=>handleClick("negativ")} title="MINUS" class="px-4 text-white font-medium rounded-lg hover:opacity-90 active:scale-95 transition">
			<img src={arrow_left} alt="" class="w-[50px] aspect-square object-contain"/>
		</button>
		<span class="font-[Rajdhani] whitespace-nowrap overflow-hidden block w-full text-7xl leading-none text-transparent [-webkit-text-stroke:2px_white]">
			0{entries?.[curr_map-2]?.id} {entries?.[curr_map-2]?.name}
		</span>
	</div>

	<!-- MIDDLE COLUMN -->
	<div class="flex items-center justify-center h-full min-h-0">
		<div class="flex flex-col h-full min-h-0">
			<!-- CHANGED: text-xl + leading-none -->
			<div class="justify-center items-center">
				<span class="font-[Rajdhani] block w-full text-center text-white text-xl leading-none">
					0{entries?.[curr_map-1]?.id} {entries?.[curr_map-1]?.name}
				</span>
			</div>
			<!-- CHANGED: h-[95%] -> flex-1 min-h-0 (takes whatever is left under the title) -->
			<div class="flex flex-1 min-h-0 items-center">
				<div class="flex flex-col items-stretch gap-1">
					<!-- CHANGED: buttons !h-8, team name text-4xl leading-none, gap-1 -->
					<button onclick={()=>changeScore("blue","add")} title="Blue +" class="{btn} !h-8">+</button>
					<span class="mx-2 font-[teko] text-4xl leading-none text-white text-center">{$matchupData.blue_short}</span>
					<button onclick={()=>changeScore("blue","sub")} title="Blue -" class="{btn} !h-8">−</button>
				</div>

				<div class="relative flex flex-col px-2 h-full justify-end items-center">
					<div class="z-0 pb-13">
						<Score mode={""} blue_score={entries?.[curr_map-1]?.score_blue} red_score={entries?.[curr_map-1]?.score_red}/>
					</div>
					<div class="absolute flex justify-end pl-2 z-20">
						<button onclick={()=>handleClick("swap")} title="swap" class="rounded-lg hover:opacity-90 active:scale-95 transition">
							<img src={switch_arrow} alt="" class="w-[50px] aspect-square"/>
						</button>
					</div>
				</div>

				<div class="flex flex-col items-stretch gap-1">
					<button onclick={()=>changeScore("red","add")} title="Red +" class="{btn} !h-8">+</button>
					<span class="mx-2 font-[teko] text-4xl leading-none text-white text-center">{$matchupData.red_short}</span>
					<button onclick={()=>changeScore("red","sub")} title="Red -" class="{btn} !h-8">−</button>
				</div>
			</div>
		</div>
	</div>

	<!-- RIGHT COLUMN: same changes as left -->
	<div class="flex flex-col min-w-0 min-h-0 items-end justify-end h-full">
		{#if curr_map != latest}
			<button onclick={()=>handleClick("positiv")} title="Plus" class="px-4 text-white font-medium rounded-lg hover:opacity-90 active:scale-95 transition">
				<img src={arrow_right} alt="" class="w-[50px] aspect-square object-contain"/>
			</button>
			<span class="font-[Rajdhani] whitespace-nowrap overflow-hidden block w-full text-7xl leading-none text-transparent [-webkit-text-stroke:2px_white]">
				0{entries?.[curr_map]?.id} {entries?.[curr_map]?.name}
			</span>
		{:else}
			<button onclick={()=>handleClick("new")} title="New Map" class="px-4 text-white font-medium rounded-lg hover:opacity-90 active:scale-95 transition">
				<img src={arrow_right} alt="" class="w-[50px] aspect-square object-contain"/>
			</button>
			<span class="font-[Rajdhani] truncate text-7xl leading-none text-transparent [-webkit-text-stroke:2px_white]">
				NEXT MAP
			</span>
		{/if}
	</div>
</div>
{/if}