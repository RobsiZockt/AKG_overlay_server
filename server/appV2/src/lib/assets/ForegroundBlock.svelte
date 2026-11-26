<script>
  let { position = 'left', Team_logo, Team_kurz, color = '#ffffff' } = $props();

  let place = $derived(
    position === 'left' ? 'left-[50px]'
    : position === 'right' ? 'right-[50px]'
    : 'left-1/2 -translate-x-1/2'
  );
</script>

<div class="absolute top-1/5 z-10 w-[256px] flex flex-col items-center gap-4 {place}">
  <img
    src={Team_logo}
    alt=""
    class="size-[256px] max-w-none shrink-0 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.7)]"
  />
  <div class="w-max px-10 py-1 -skew-x-[24deg] shadow-lg" style="background-color: {color}">
    <p class="skew-x-[24deg] translate-y-[0.1em] whitespace-nowrap font-[teko] uppercase tracking-wide text-5xl leading-[1.1] text-white">
      {Team_kurz}
    </p>
  </div>
</div>