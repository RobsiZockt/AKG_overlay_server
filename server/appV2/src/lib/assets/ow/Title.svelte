<script>
    let {title,version} = $props();
</script>

      <div class="flex items-end gap-3">
        <span class="font-mono text-white text-4xl xl:text-5xl 2xl:text-7xl drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)] p-2 text-center">
          {title}
        </span>
        <span class="font-mono text-gray-400 text-sm border border-gray-600 rounded px-2 py-0.5 mb-3 2xl:mb-5">
          {version}
        </span>
      </div>