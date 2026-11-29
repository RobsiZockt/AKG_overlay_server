

<script>
    let { type, color = 'gray', text } = $props();

    const styles = {
        gray:   { box: 'text-gray-300 bg-gray-400/10 border-gray-400/40',       sub: 'text-gray-200/70' },
        yellow: { box: 'text-yellow-300 bg-yellow-400/10 border-yellow-400/40', sub: 'text-yellow-200/70' },
        red:    { box: 'text-red-300 bg-red-400/10 border-red-400/40',          sub: 'text-red-200/70' },
        green:  { box: 'text-green-300 bg-green-400/10 border-green-400/40',    sub: 'text-green-200/70' },
        blue:   { box: 'text-blue-300 bg-blue-400/10 border-blue-400/40',       sub: 'text-blue-200/70' }
    };

    const s = $derived(styles[color] ?? styles.gray);
</script>

<div class="flex items-center gap-2 font-mono text-sm border rounded px-3 py-1 {s.box}">
    <span class="font-bold tracking-widest">{type.toUpperCase()}</span>
    <span class={s.sub}>– {text}</span>
</div>


