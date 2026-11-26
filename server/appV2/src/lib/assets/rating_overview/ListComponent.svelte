<script>
  let { data, index, open = false } = $props();

  const isHeader = $derived(index === 0);
  const isTop3 = $derived(index >= 1 && index <= 3);

  const cols = [
    { key: 'rank',   justify: 'justify-center' },
    { key: 'name',   justify: 'justify-start' },
    { key: 'rating', justify: 'justify-center' },
    { key: 'rd',     justify: 'justify-center' },
    { key: 'games',  justify: 'justify-center' }
  ];
</script>


<div
  class="grid grid-cols-[72px_1fr_140px_120px_120px] w-full h-full font-mono text-xl cursor-pointer
         border-x border-white/25 border-b border-b-white/10
         {isHeader
           ? 'bg-white/10 border-y border-y-white/40 text-yellow-300 uppercase tracking-widest text-sm'
           : 'text-gray-200'}
         {!isHeader && isTop3 ? 'bg-yellow-300/5' : ''}
         {!isHeader && open
           ? 'bg-white/10 shadow-[inset_3px_0_0_0_#fde047]'
           : !isHeader ? 'hover:bg-white/5' : ''}"
>
  {#each cols as col}
    <span
      class="flex items-center px-4 overflow-hidden whitespace-nowrap border-l border-white/15 first:border-l-0
             drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)] {col.justify}
             {!isHeader && col.key === 'rank' ? 'text-yellow-300 font-bold' : ''}"
    >
      {data[col.key]}
    </span>
  {/each}
</div>
