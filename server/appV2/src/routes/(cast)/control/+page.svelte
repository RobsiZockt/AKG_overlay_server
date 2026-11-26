<script>
    import Timer from "$lib/assets/cast/timer.svelte";
    import Header from "$lib/assets/header.svelte";
    import Navbar from "$lib/assets/cast/navbar.svelte";

    import LiveControl from "$lib/assets/cast/sub_pages/LiveControl.svelte";
    import TeamSetup from "$lib/assets/cast/sub_pages/TeamSetup.svelte";
    import Setup from "$lib/assets/cast/sub_pages/Setup.svelte";
    
  let current_tag = "Live";
  let updateData = (newData) => {
    current_tag =newData;
  }
</script>

<svelte:head>
  <title>RZ Prod Tool - {current_tag}</title>
</svelte:head>

<div class="flex flex-col w-full h-dvh bg-[#2b2d30] overflow-hidden">
  <div class="w-full h-[68px] shrink-0 relative">
    <div class="absolute inset-0">
      <Header/>
    </div>
    <div class="absolute inset-0 z-2">
      <Timer/>
    </div>
  </div>

  <div class="shrink-0">
    <Navbar current_tab={updateData} />
  </div>

  <main class="flex-1 min-h-0 w-full">
    {#if current_tag === "Live"}
      <div class="flex h-full w-full">
        <LiveControl/>
      </div>
    {:else if current_tag === "Setup"}
      <Setup/>
    {:else if current_tag === "Teams"}
      <TeamSetup/>
    {/if}
  </main>
</div>