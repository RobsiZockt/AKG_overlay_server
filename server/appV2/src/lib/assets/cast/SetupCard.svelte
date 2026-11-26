<script>
    let { title = "", class: klass = "", children } = $props();
</script>

<style>

	.boxed {
  position: relative;
  border: 2px solid #1b1b1b;
  padding: 20px;
  margin: 20px 0;
  border-radius: 8px;
}

.boxed-title {
  position: absolute;
  top: 0;
  left: 20px;
  transform: translateY(-50%);
  background: #2b2d30; /* match your page background */
  padding: 0 10px;
  font-weight: bold;
  font-size: 14px;
}

</style>


<section class="boxed {klass}">
    <h2 class="boxed-title text-zinc-300">
        {title}
    </h2>
    <div class="p-2">
        {@render children?.()}
    </div>
</section>