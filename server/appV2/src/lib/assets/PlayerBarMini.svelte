<script>
  let { team = 'blue', name, main, role = '' } = $props();

  const styles = {
    blue: { row: 'flex-row-reverse border-r-[6px] border-blue-500', align: 'items-end text-right' },
    red:  { row: 'flex-row border-l-[6px] border-red-500',          align: 'items-start text-left' }
  };
  let s = $derived(styles[team.toLowerCase()] ?? styles.blue);
</script>

<div class="h-full w-full min-w-0 flex bg-slate-900/80 [direction:ltr] {s.row}">
  <img src={main} alt="" class="h-full aspect-square object-contain shrink-0" />
  <div class="flex-1 min-w-0 flex flex-col justify-center px-3 gap-1 {s.align}">
    <span class="max-w-full truncate font-[teko] uppercase text-[36px] leading-[1.1] text-white">{name}</span>
    <span class="max-w-full truncate text-[22px] leading-none text-white/80 uppercase">{role}</span>
  </div>
</div>