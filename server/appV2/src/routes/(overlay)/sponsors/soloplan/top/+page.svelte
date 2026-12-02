<script>
import { page } from "$app/state";
import soloplan from "$lib/assets/logos/Soloplan_wide.png";
import soloplan_hc from "$lib/assets/logos/Soloplan_wide_HC.png"
const bg = $derived(page.url.searchParams.get('bg'));
const hc = $derived(page.url.searchParams.get('hc'));
// black is the default, only bg=nobg makes it transparent
const conf = $derived(
    "relative m-0 p-0 pl-[16px] pb-[16px] flex w-[1024px] h-[343px] overflow-hidden justify-center " +
    "[clip-path:polygon(0_0,0_283px,27px_100%,100%_100%,100%_0)] " +
    (bg=="nobg" ? "" : "bg-[#282828ee]")
);
</script>

<div class={conf}>
    <img src={hc=="true"?soloplan_hc:soloplan} alt="" class="h-[95%] w-[90%] bg-contain object-contain bg-no-repeat"/>

    <svg
        class="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1024 343"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            fill="white"
            fill-opacity="0.35"
            fill-rule="evenodd"
            d="
              M0 -5 L0 283 L27 343 L1030 343 L1030 -5 Z
              M3 -5 L3 282 L29 340 L60 340 L65 329 L400 329 L405 340
              L560 340 L565 329 L900 329 L905 340 L1030 340 L1030 -5 Z
            "
        />

        <polygon fill="#fde047" points="398,343 450,343 459,322 407,322" />
    </svg>
</div>