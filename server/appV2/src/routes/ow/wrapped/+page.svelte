<script>
  import OneStatPage from "$lib/assets/wrapped/pages/OneStatPage.svelte";
  import Scaled from "$lib/assets/wrapper/Scaled.svelte";
  import { redirect, error } from '@sveltejs/kit';

  let data  = $state([]);
  let query = $state('');
  let lookup= $state();

      const token = localStorage.getItem('token');
    if (!token) throw error(500, 'Internal Error');;

  async function load() {
  const teamlist = await fetch('/api/pred/teamlist',{headers: { Authorization: `Bearer ${token}` }});
  const teams = await teamlist.json();
  const teamcolors = await(await fetch('/api/wrapped/teamcolors',{headers: { Authorization: `Bearer ${token}` }})).json();
  console.log(teamcolors);
   lookup = new Map(teamcolors.map(team =>[team.team_tag,team]));

  data = teams
    .map((t) => t.customfieldvalues_teamkurzel)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  
}
$effect(()=>{load();})

  const filtered = $derived(
    data.filter((id) => id.toLowerCase().includes(query.trim().toLowerCase()))
  );
</script>

<svelte:head>
  <title>OW Uniliga Wrapped - by RZ</title>
</svelte:head>

<main class="mx-auto w-full h-dvh p-6 flex flex-col items-center justify-center max-w-[1330px]">
  <input
    bind:value={query}
    placeholder="Search team… (aktuell nur by Kürzel möglich)"
    class="mb-6 w-full rounded border px-4 py-2 dark:text-gray-100"
  />

  <div class="w-full h-[90%] grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {#each filtered as id (id)}
      <a
        href="/wrapped/{encodeURIComponent(id)}"
        class="block transition-transform hover:scale-105"
      >
      <Scaled width={1080} height={1920} class="pointer-events-none">
        <OneStatPage top="Wrapped for" stat={lookup.get(id).team_name} bottom="" team={{color:lookup.get(id).color,season:"Winter 2026/27"}} overwrite={true} />
    </Scaled>
      </a>
    {/each}
  </div>
</main>