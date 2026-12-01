<script>
    let {round="", t1_ban="", t2_ban=""}= $props();
    let noban=$state(false);
    if(t1_ban =="" && t2_ban=="")
        noban=true;
</script>

<!-- border-r = separator to the next sibling in the row; last:border-r-0 drops it on the final one -->
<div class="flex  gap-1 px-4 py-2 font-mono
            bg-white/5 border-white/10 shadow-[inset_3px_0_0_0_#6b7280]">
            
    <div class="flex items-center object-contain">
        <span class="w-full whitespace-nowrap overflow-hidden block
                    text-3xl uppercase tracking-widest text-transparent
                    [-webkit-text-stroke:1px_white]">
            R{round}
        </span>
    </div>
        <img src={t1_ban} alt=""/>
        <div class="w-[2%]"></div>
        <img src={t2_ban} alt=""/>
    
</div>