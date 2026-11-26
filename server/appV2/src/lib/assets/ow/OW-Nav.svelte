<script>
    let {current} =$props()
    let pages={
        "rating": {
            "name":"Liga Rating",
            "uri":"/team_rating"
        },
        "prediction":{
            "name":"Map Prediction",
            "uri":"/team_prediction"
        },
        "next":{
            "name":"Upcomming Games",
            "uri":"/next_week"
        }
    }
</script>

    <div class="h-10 w-full shrink-0 flex items-center justify-end">
    {#each Object.entries(pages) as [key,page]}
        {#if key!=current}
        <a class="w-auto h-full flex" href={page.uri}>
            <span class="text-gray-300 text-lg 2xl:text-2xl underline drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)] whitespace-pre font-['Cascadia_Mono'] font-mono p-2"> {page.name}</span>
        </a>
        {/if}
    {/each}
    </div>