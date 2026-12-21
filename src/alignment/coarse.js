// Search at a different time and text resolution than the detailed paths.
// One number per primary-pronunciation phone. No label, index hint or beam
// from the verifier enters here. A match can propose an island only.
export function scan(
  forms,
  {
    stride = 4,
    scale = 0.84,
    restart = 1e-6,
    top = 3,
    speed = 1,
    uncertain = 0.48,
    confidence = 0.7,
  } = {},
) {
  const n = forms.length;
  const size = forms.reduce((s, w) => s + w[0].length, 0);
  const symbols = new Uint8Array(size),
    pos = new Int32Array(size);
  const begin = new Int32Array(n);
  const prior = new Float32Array(40),
    like = new Float32Array(40);
  const hold = new Float32Array(40),
    leave = new Float32Array(40);
  let m = 0;
  for (let i = 0; i < n; i++) {
    begin[i] = m;
    for (const p of forms[i][0]) {
      symbols[m] = p;
      pos[m++] = i;
    }
  }
  const p = new Float32Array(m).fill(1 / m);
  // Individual pronunciations may last less than a single search frame.
  const best = new Float64Array(top),
    where = new Int32Array(top);
  let frames = 0,
    normalizer = 1;
  prior.fill(1);
  return (obs) => {
    if (obs.sil > 0.84 || obs.hold >= 0.97) return null;
    for (let i = 1; i < 40; i++) {
      const x = obs.weight[i * 2 - 1],
        y = obs.weight[i * 2];
      prior[i] *= 0.5 * (x + y);
    }
    if (++frames < stride) return null;
    for (let i = 1; i < 40; i++) {
      like[i] = prior[i] ** scale;
      prior[i] = 1;
      const phase = obs.weight[2 * i] - obs.weight[2 * i - 1];
      const out = Math.max(0.16, Math.min(0.87, 0.144 * stride * speed + uncertain * phase));
      hold[i] = (1 - out) * like[i];
      leave[i] = out;
    }
    frames = 0;
    // Defer division until the next search step. Keep the previous two exits
    // in scalars. A single scan computes normalization and the strongest hits.
    let total = 0,
      one = 0,
      two = 0;
    const seed = restart / m;
    best.fill(0);
    for (let i = 0; i < m; i++) {
      const symbol = symbols[i],
        previous = p[i] * normalizer;
      const value = previous * hold[symbol] + (0.89 * one + 0.11 * two + seed) * like[symbol];
      two = one;
      one = previous * leave[symbol];
      p[i] = value;
      total += value;
      if (value <= best[top - 1]) continue;
      let j = top - 1;
      while (j > 0 && value > best[j - 1]) {
        best[j] = best[j - 1];
        where[j] = where[j - 1];
        j--;
      }
      best[j] = value;
      where[j] = i;
    }
    if (!(total > 0 && Number.isFinite(total))) throw Error('Invalid coarse path');
    normalizer = 1 / total;
    const result = [];
    for (let k = 0; k < top; k++) {
      const i = where[k],
        w = pos[i];
      if (best[k] === 0 || result.some((x) => x.pos === w)) continue;
      result.push({
        pos: w,
        offset: i - begin[w],
        score: Math.min(14, 5 + confidence * Math.log(1 + best[k] * normalizer * m)),
      });
    }
    return result;
  };
}
