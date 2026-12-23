import sharp from "sharp";

const DEFAULT_COLOR = "#ffaa00";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function toHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return { h, s, l };
}

function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return {
    r: hue(h + 1 / 3) * 255,
    g: hue(h) * 255,
    b: hue(h - 1 / 3) * 255,
  };
}

// lifts too-dark colors to minLightness, keeps hue and saturation
function ensureMinLightness(r, g, b, minLightness = 0.45) {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (l >= minLightness) return { r, g, b };
  return hslToRgb(h, s, minLightness);
}

async function fetchImageBuffer(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Fetch failed (${response.status})`);

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) throw new Error("URL did not return an image");

    const len = Number(response.headers.get("content-length") || 0);
    if (len > MAX_BYTES) throw new Error("Image too large");

    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.byteLength > MAX_BYTES) throw new Error("Image too large");
    return buf;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getDominantColor(url, fallback = DEFAULT_COLOR) {
  if (!url) return fallback;

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return fallback;

    const buf = await fetchImageBuffer(parsed.toString());

    // downscale to 32x32 RGBA raw pixels
    const size = 32;
    const { data } = await sharp(buf)
      .resize(size, size, { fit: "fill" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const buckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 128) continue;                 // transparent
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max > 240 && min > 240) continue;  // near white
      if (max < 25) continue;                // near black
      if (max - min < 20) continue;          // grey / unsaturated

      // quantize to 16 levels per channel
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const e = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
      e.count++;
      e.r += r;
      e.g += g;
      e.b += b;
      buckets.set(key, e);
    }

    let best = null;
    for (const e of buckets.values()) {
      if (!best || e.count > best.count) best = e;
    }
    if (!best) return fallback;

    const { r, g, b } = ensureMinLightness(
        best.r / best.count,
        best.g / best.count,
        best.b / best.count,
        0.45 // 0 = black, 1 = white; ~0.4 to 0.55 works well on dark backgrounds
    );
    return toHex(r, g, b);
  } catch (err) {
    console.warn(`getDominantColor failed for ${url}: ${err.message}`);
    return fallback;
  }
}

// CLI usage: node dominantColor.js https://example.com/logo.png
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1]?.endsWith("dominantColor.js")) {
  const url = process.argv[2];
  getDominantColor(url).then((hex) => console.log(hex));
}