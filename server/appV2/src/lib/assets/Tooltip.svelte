<script>
    let { text, children } = $props();
    const id = $props.id();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="group/tt relative w-fit cursor-help" tabindex={text ? 0 : undefined}
     aria-describedby={text ? id : undefined}>
  {@render children()}

  {#if text}
    <span {id} role="tooltip"
          class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2
                 w-max max-w-56 rounded border border-white/15 bg-neutral-900 px-2 py-1
                 text-center text-xs text-gray-200 normal-case tracking-normal whitespace-normal shadow-lg
                 invisible opacity-0 transition-all duration-150
                 group-hover/tt:visible group-hover/tt:opacity-100
                 group-focus-within/tt:visible group-focus-within/tt:opacity-100">
      {text}
    </span>
  {/if}
</div>