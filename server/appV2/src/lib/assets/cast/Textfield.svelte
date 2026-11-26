<script>
    let { placeholdertxt = "", value = $bindable(""), width=100, height=50, onBlur=()=>{}, fluid=false} = $props();

function test(){
    onBlur();
}
</script>

<input
    class="flex p-3 text-zinc-300 text-base {fluid ? 'flex-1 min-w-0' : 'shrink-0'}"
    style={fluid ? `height: ${height}px;` : `width: ${width}px; height: ${height}px;`}
    placeholder={placeholdertxt.toString()}
    bind:value
    onblur={()=>test()}
/>
