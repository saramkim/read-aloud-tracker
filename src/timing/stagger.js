import { timing } from './timing.js';

// Two independently staggered 40 ms estimators see the same speech. The
// last prediction has to be transported into today's word coordinates.
// Forecasts about 60 ms after the older sample cover the middle of
// today's upcoming interval. A 20 ms transition still counts as a flash.
export function stagger(anchor, count, options) {
  const { blend = 0.32 } = options;
  const select = timing(anchor, count, { ...options, step: 20 });
  let before;
  let buffer;
  return (x) => {
    const previous = before;
    before = { center: x.center, p: x.p.slice() };
    if (!previous || !blend || Math.abs(x.center - previous.center) > 3) return select(x);
    const { p, center } = previous;
    const d = x.center - center;
    buffer ??= new Float32Array(x.p.length);
    buffer.set(x.p);
    const mix = (i, v) => {
      buffer[i] += (v - buffer[i]) * blend;
    };
    for (let k = 0; k < 7; k++) {
      const j = k + d;
      if (j < 0 || j >= 7) continue;
      for (let i = 0; i < 6; i++) mix(6 * k + i, p[6 * j + i]);
      if (p.length >= 164) {
        for (let h = 0; h < 5; h++) {
          for (let offset of [45, 55]) {
            const old = offset + h * 20 + j;
            const fraction = h === 0 || h === 4 ? 0.25 : 0.5;
            mix(offset + h * 20 + k, p[old] + fraction * (p[old + 20] - p[old]));
          }
        }
      }
    }
    mix(42, p[42]);
    mix(43, p[43]);
    return select({ ...x, p: buffer.subarray(0, x.p.length) });
  };
}
