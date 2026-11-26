<script>
  let { team = 'blue', name, main, extra = '', role = '', slot } = $props();

  // full class names so Tailwind can see them
  const styles = {
    blue: {
      row: 'flex-row-reverse border-r-[8px] border-blue-500',
      fade: 'bg-linear-to-l from-blue-600/60 to-transparent items-end text-right',
      rev: 'flex-row-reverse'
    },
    red: {
      row: 'flex-row border-l-[8px] border-red-500',
      fade: 'bg-linear-to-r from-red-600/60 to-transparent items-start text-left',
      rev: 'flex-row'
    }
  };

  let s = $derived(styles[team.toLowerCase()] ?? styles.blue);
  let roleIcon = $derived(
    slot === 1 ? '../img/icons/Tank_icon.svg'
    : slot <= 3 ? '../img/icons/Damage_icon.svg'
    : slot <= 5 ? '../img/icons/Support_icon.svg'
    : ''
  );
</script>

<div class="h-full min-h-0 flex bg-slate-900/80 {s.row}">
  <img src={main} alt="" class="h-full aspect-square object-contain" />

  <div class="flex-1 min-w-0 flex flex-col justify-center px-6 gap-2 {s.fade}">
    <div class="flex items-center gap-4 max-w-full {s.rev}">
      {#if roleIcon}<img src={roleIcon} alt="" class="h-12 w-12 shrink-0" />{/if}
      <span class="font-[teko] translate-y-[0.075em] uppercase tracking-wide text-[80px] leading-none text-white truncate">{name}</span>
    </div>
    <div class="flex items-center gap-5 text-[30px] leading-none {s.rev}">
      <span class="text-white/80 uppercase">{role}</span>
      {#if extra}
        <span class="text-[#35a652] uppercase font-bold">{extra}</span>
      {/if}
    </div>
  </div>
</div>