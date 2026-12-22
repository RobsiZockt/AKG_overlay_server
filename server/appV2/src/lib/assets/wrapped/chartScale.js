// Dynamic y-scale. minSpan stops tiny changes from looking dramatic.
function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(raw));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

export function yScale(values, { minSpan, floor }) {
  const min = Math.min(...values), max = Math.max(...values);
  const span = Math.max(max - min, minSpan) * 1.15;
  const lo = Math.max(floor, (min + max) / 2 - span / 2);
  const hi = lo + span;
  const step = Math.max(1, niceStep(span / 4));
  const ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  return { lo, hi, ticks };
}
