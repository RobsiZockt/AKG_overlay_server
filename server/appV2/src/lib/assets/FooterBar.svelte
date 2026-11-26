<script>
  let { Map_name, Map_type } = $props();

  const sizes = {
    wide:  { name: 'text-[68px]', type: 'text-[28px]' },
    mid:   { name: 'text-[54px]', type: 'text-[24px]' },
    small: { name: 'text-[42px]', type: 'text-[20px]' }
  };

  let width = $state(0);
  let s = $derived(width >= 500 ? sizes.wide : width >= 300 ? sizes.mid : sizes.small);
</script>

<div bind:clientWidth={width} class="w-full h-full">
  <div
    class="absolute bottom-0 inset-x-0 z-20 h-[116px] bg-[#0a0a0add] text-white
           flex flex-col items-center justify-center shadow-[inset_0_4px_0_0_#ffffff26]"
  >
    <p class="max-w-full truncate px-8 translate-y-[0.1em] font-[teko] uppercase tracking-wider leading-[1.1] {s.name}">
      {Map_name}
    </p>
    <p class="uppercase tracking-[0.3em] leading-none text-white/60 {s.type}">
      {Map_type}
    </p>
  </div>
</div>