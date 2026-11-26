<script>
    let {head_txt,value} = $props();
</script>

<div class="flex flex-col items-center justify-center gap-1 min-w-0 px-4 py-3 font-mono
            border-l border-white/15 border-b border-b-white/10
            [&:nth-child(4n+1)]:border-l-0">
  <span class="text-yellow-300 uppercase tracking-widest text-sm whitespace-pre
               drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">{head_txt}</span>
  <span class="text-gray-200 text-xl whitespace-pre
               drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">{value}</span>
</div>