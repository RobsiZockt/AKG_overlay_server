<script>
    import { stream_config_static } from "$lib/stores/stream_config";
    import { onMount } from "svelte";

    let {mode="", time=""} = $props();
    const target = $state(new Date());
    let finished = $state(false);
    let timer = $state([0,0,0]);

    const SHOW_CLOCK_AFTER_MS = 2 * 60 * 1000; // 2 minutes at 00:00
    let finishedAt = null;

    $effect(()=>{
        if(time=="") return;
        if(finished==true)return;
        if(mode=="starting"){
            const set_time = time.split(":");
            target.setHours(parseInt(set_time[0]),parseInt(set_time[1]),0,0);
        }
        else if(mode=="pause"){
            const set_time = time;
            const reset = new Date();
            target.setMinutes(reset.getMinutes() + parseInt(set_time));
            target.setSeconds(reset.getSeconds());
        }
    })

    function update(){
        const now = new Date();

        if(finished){
            // countdown is over: after 2 min of 00:00 show the current time
            if(now - finishedAt >= SHOW_CLOCK_AFTER_MS){
                timer = [now.getHours(), now.getMinutes(), now.getSeconds()];
            }
            return;
        }

        const diff = target - now;

        if(diff<=0){
            finished = true;
            finishedAt = now;
            timer = [0,0,0];
            return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        timer = [hours,minutes,seconds];
    }

    onMount(()=>{
        stream_config_static.load();
        const calc = setInterval(update,500);
        return ()=>clearInterval(calc);
    });

    const classconf="text-white text-8xl";
</script>

<div class="flex">
    {#if timer[0] !=0}
    <span class={classconf}>{timer[0]}</span>
    <span class={classconf}>:</span>
    {/if}

    {#if timer[1]<10}
    <span class={classconf}>0</span>
    {/if}
    <span class={classconf}>{timer[1]}</span>
    <span class={classconf}>:</span>
    {#if timer[2]<10}
    <span class={classconf}>0</span>
    {/if}
    <span class={classconf}>{timer[2]}</span>
</div>