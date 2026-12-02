<script>
import { page } from "$app/state";
import soloplan from "$lib/assets/logos/Soloplan_wide.png";
import soloplan_hc from "$lib/assets/logos/Soloplan_wide_HC.png";

const bg = $derived(page.url.searchParams.get('bg'));
const hc = $derived(page.url.searchParams.get('hc'));

const fill = $derived(bg === "black" ? "#282828ee" : "transparent");

const outer = "M0 28 L12 0 L1012 0 L1024 28 L1024 343 L0 343 Z";
const inner = "M3 34 L17 3 L300 3 L305 14 L720 14 L725 3 L1007 3 L1021 34 L1021 340 L440 340 L435 329 L105 329 L100 340 L3 340 Z";

// plate: 78px tall (34px padding + 44px into the logo), 24° slant => 0.445 * 78 ≈ 35px shift
const plate = "#232323";
</script>

<div class="relative m-0 p-0 w-[1024px] h-[343px] overflow-hidden drop-shadow-[0_1.4px_1.4px_rgba(0,0,0,0.8)]">

    <!-- 1. background fill -->
    <svg viewBox="0 0 1024 343" class="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <path d={inner} {fill} />
    </svg>

    <!-- 2. content layer, clipped to the inner border edge -->
    <div class="absolute inset-0 flex items-center justify-center px-[56px] py-[34px]"
         style:clip-path={`path('${inner}')`}>
        <div class="relative h-full max-w-full">
            <img src={hc === "true" ? soloplan_hc : soloplan} alt=""
                 class="block h-full w-auto max-w-full object-contain" />

            <!-- left flank: leans "/" -->
            <div class="absolute top-[-34px] left-[-600px] w-[635px] h-[34px]"
                 style="background:{plate}; clip-path: polygon(0 0, 100% 0, 600px 100%, 0 100%);"></div>

            <!-- right flank: starts at 2/3 of the logo, leans "\" -->
            <div class="absolute top-[-34px] left-[64%] w-[600px] h-[34px]"
                 style="background:{plate}; clip-path: polygon(0 0, 100% 0, 100% 100%, 35px 100%);"></div>
        </div>
    </div>

    <!-- 3. border + accents on top -->
    <svg viewBox="0 0 1024 343" class="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <path d={outer + " " + inner} fill="#ffffff" fill-opacity="0.35" fill-rule="evenodd" />
        <polygon points="130,0 250,0 244,10 124,10" fill="#fde047" />
        <polygon points="794,333 924,333 930,343 800,343" fill="#fde047" />
    </svg>
</div>