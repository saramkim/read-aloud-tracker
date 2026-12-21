const clip = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));

// Current packet only. Five simple first-order low-pass differences.
// Keep an adaptive noise floor and a running reference per band, so mic
// gain is not a proxy for pauses. Do not use utterance normalization.
export function acoustics() {
  const filters = new Float64Array(4),
    poles = [0.045, 0.16, 0.41, 0.77];
  let floor, mean, prior;
  return (pcm) => {
    if (pcm.length !== 640) throw RangeError('Expected one 40 ms packet');
    const powers = [0, 0, 0, 0, 0],
      sub = [0, 0, 0, 0];
    for (let k = 0; k < pcm.length; k++) {
      const v = pcm[k];
      let lo = 0;
      for (let j = 0; j < 4; j++) {
        filters[j] += poles[j] * (v - filters[j]);
        powers[j] += (filters[j] - lo) ** 2;
        lo = filters[j];
      }
      powers[4] += (v - lo) ** 2;
      sub[Math.floor(k / 160)] += v * v;
    }
    const log = (v) => Math.log(1 + v / 640);
    const level = powers.map(log);
    floor ??= level.slice();
    mean ??= level.slice();
    prior ??= level.slice();
    const out = [];
    for (const [i, v] of level.entries()) {
      out.push(clip((v - floor[i]) / 6), clip((v - mean[i]) / 4), clip((v - prior[i]) / 4));
      floor[i] += (v - floor[i]) * (v < floor[i] ? 0.33 : 0.009);
      mean[i] += 0.038 * (v - mean[i]);
    }
    prior = level;
    // Peak periodicity at plausible voiced periods (80 to 400 Hz).
    let best = 0;
    for (let lag = 40; lag <= 200; lag += 4) {
      let xy = 0,
        xx = 1,
        yy = 1;
      for (let i = 200; i < 640; i += 4) {
        const x = pcm[i],
          y = pcm[i - lag];
        xy += x * y;
        xx += x * x;
        yy += y * y;
      }
      best = Math.max(best, xy / Math.sqrt(xx * yy));
    }
    // At a similar volume, a steady broadband masker and a vowel often
    // differ in short-lag correlation and spectral tilt.
    for (const lag of [1, 2, 4, 8, 12, 16, 24, 32, 48]) {
      let r = 0;
      for (let i = lag; i < 640; i++) r += pcm[i] * pcm[i - lag];
      out.push(r / (sub[0] + sub[1] + sub[2] + sub[3] + 1));
    }
    for (let i = 1; i < level.length; i++) out.push(clip((level[i] - level[i - 1]) / 3));
    return [
      ...out,
      best,
      clip((log(Math.max(...sub)) - log(Math.min(...sub))) / 5),
      clip((log(sub[3]) - log(sub[0])) / 4),
    ];
  };
}
