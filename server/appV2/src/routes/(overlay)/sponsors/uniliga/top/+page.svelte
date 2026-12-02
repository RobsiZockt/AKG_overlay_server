<script>
import { page } from "$app/state";
import logo from "$lib/assets/logos/Uniliga-TeilnehmerLogo-weiss-longversion.png";
const bg = $derived(page.url.searchParams.get('bg'));
// black is the default, only bg=nobg makes it transparent
const conf = $derived(
    "relative m-0 p-0 pr-[16px] pb-[16px] flex w-[1024px] h-[343px] overflow-hidden justify-center " +
    "[clip-path:polygon(0_0,100%_0,100%_283px,calc(100%-27px)_100%,0_100%)] " +
    (bg=="nobg" ? "" : "bg-[#282828ee]")
);
</script>

<div class={conf}>
    <div class="h-[95%] w-[90%] flex items-center justify-center">
        <img src={logo} alt="" class="h-[87.5%] w-[87.5%] bg-contain object-contain bg-no-repeat"/>
    </div>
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
              M-6 -5 L1024 -5 L1024 283 L997 343 L-6 343 Z
              M-6 -5 L1021 -5 L1021 40 L1010 65 L1010 165 L1021 190 L1021 282
              L995 340 L870 340 L865 329 L455 329 L450 340
              L330 340 L325 329 L155 329 L150 340 L-6 340 Z
            "
        />

        <!-- Yellow accent "\" at the lower end of the thick right-edge section -->
        <polygon fill="#fde047" points="1000,172 1030,172 1039,221 1009,214" />
    </svg>
</div>