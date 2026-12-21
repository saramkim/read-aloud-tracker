// Relative to what the existing controller would show, align observations
// in *text* coordinates. A slot can point to a different word on the next hop.
export function locate(x, w) {
  const i = w - x[0] + 1,
    j = w - x[1] + 1;
  return i >= 0 && i < 4 ? i : j >= 0 && j < 4 ? 4 + j : -1;
}

export const SIGNAL = 272;
const clip = (x) => Math.max(-1, Math.min(1, x));
export function signals() {
  const tail = new Float32Array(SIGNAL);
  const hist = Array.from({ length: 17 }, () => new Float32Array(192));
  const lags = [0, 3, 8, 16];
  let t = 0,
    previous = -1,
    blank = 0,
    age = 0,
    span = 0,
    tempo = 24,
    uncertainty = 10;
  let lastSpan = 0,
    lastJump = 0,
    silence = 0,
    local = 0,
    level = -0.5,
    min = -0.9;
  return (x, grid) => {
    const w = x[3],
      power = x[109];
    // Envelope following with an asymmetric floor and reference level.
    min += (power - min) * (power > min ? 0.004 : 0.14);
    level += (power - level) * (power < level ? 0.013 : 0.18);
    silence += 0.15 * (x[104] - silence);
    local += 0.06 * (power - local);
    lastJump *= 0.95;
    age++;
    span++;
    if (w < 0) blank++;
    else if (w !== previous) {
      if (w === previous + 1 && blank < 6 && age > 5 && age < 80) {
        const difference = age - tempo;
        tempo += 0.21 * difference;
        uncertainty += 0.18 * (Math.abs(difference) - uncertainty);
      } else if (previous >= 0 && w !== previous + 1) lastJump = 1;
      lastSpan = span;
      previous = w;
      age = span = 0;
    }
    hist[t % 17].set(x);
    let j = 0;
    for (let k = 96; k < 168; k++) tail[j++] = x[k];
    for (const lag of lags) {
      const z = hist[(t + 17 - lag) % 17];
      for (let k = w - 1; k <= w; k++) {
        const slot = locate(z, k);
        for (let h = 0; h < 8; h++) tail[j++] = slot < 0 ? 0 : z[8 + 11 * h + slot];
        for (let h = 0; h < 3; h++) tail[j++] = slot < 0 ? 0 : z[168 + 8 * h + slot];
      }
      tail[j++] = z[16]; // other location
      tail[j++] = z[17]; // off script
      tail[j++] = z[18]; // gap
      tail[j++] = z[104];
      tail[j++] = z[109];
      tail[j++] = z[110];
      tail[j++] = clip((w - z[3]) / 4);
      tail[j++] = clip((w - z[0]) / 4);
    }
    const s = locate(x, w);
    // Keep duration, pointer phase, local onsets and the 7 edge questions.
    for (const k of [1, 3, 14, 15, 26, 27, 38, 39, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55])
      tail[j++] = s < 0 ? 0 : grid[s * 110 + k] / 255;
    for (let k = 68; k < 110; k++) tail[j++] = s < 0 ? 0 : grid[s * 110 + k] / 255;
    tail[j++] = clip(lastSpan / 60);
    tail[j++] = clip(age / 25);
    tail[j++] = clip(blank / 20);
    tail[j++] = clip((age - tempo) / tempo);
    tail[j++] = clip(tempo / 50);
    tail[j++] = clip(uncertainty / 25);
    tail[j++] = lastJump;
    tail[j++] = silence;
    tail[j++] = local;
    tail[j++] = min;
    tail[j++] = level;
    tail[j++] = clip((power - local) * 5);
    tail[j++] = clip((power - level) * 5);
    tail[j++] = clip((power - min) * 5);
    tail[j++] = clip((level - min) * 5);
    tail[j++] = clip(x[2] / 12);
    tail[j++] = clip(t / 50);
    tail[j++] = Number(s >= 0);
    if (j !== SIGNAL) throw Error('Unexpected cue vector ' + j);
    if (w >= 0) blank = 0;
    t++;
    return tail;
  };
}
