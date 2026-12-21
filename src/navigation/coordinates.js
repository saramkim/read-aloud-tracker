// Share measurements between the four text occurrences most relevant for
// this decision. Nothing here consumes a decoded transcript or a future hop.
import { locate } from './signal.js';

export const LOCAL = 160,
  GLOBAL = 144,
  SLOTS = 4,
  STRIDE = GLOBAL + LOCAL * SLOTS;
const byte = (x) => Math.max(0, Math.min(255, Math.round(255 * x)));
const signed = (x) => byte(0.5 + 0.5 * x);
const taps = [2, 6, 13, 27];
const bit = (x, i) => (i < 0 ? 0 : x[8 + i]);

export function coordinates(anchor) {
  let held = anchor,
    age = 0,
    quiet = 0,
    last = -1,
    tempo = 24,
    variation = 8,
    change = 0,
    t = 0;
  let prior = -1,
    span = 0,
    level = -0.55,
    base = -0.78,
    pause = 0,
    recent = 0;
  const history = Array.from({ length: 28 }, () => new Float32Array(192));
  const bands = new Float32Array(16),
    short = new Float32Array(16),
    mean = new Float32Array(16);
  const ids = new Int32Array(SLOTS),
    data = new Uint8Array(STRIDE);
  const output = { ids, data };
  return (x, grid, spectrum, n) => {
    const displayed = x[3];
    let lead = -1,
      score = -1;
    for (let j = 0; j < 8; j++) {
      const w = (j < 4 ? x[0] : x[1]) + (j % 4) - 1;
      if (w < 0 || w >= n || locate(x, w) !== j) continue;
      const p = x[8 + j] + 2 * x[19 + j] + x[30 + j];
      if (p > score) {
        score = p;
        lead = w;
      }
    }
    const center = displayed >= 0 ? displayed : lead >= 0 ? lead : held;
    ids[0] = center;
    ids[1] = center + 1 < n ? center + 1 : -1;
    ids[2] = center > 0 ? center - 1 : -1;
    ids[3] = -1;
    let best = -1;
    for (let j = 0; j < 8; j++) {
      const w = (j < 4 ? x[0] : x[1]) + (j % 4) - 1;
      if (w < 0 || w >= n || Math.abs(w - center) < 2 || locate(x, w) !== j) continue;
      const p = x[8 + j] + 2 * x[19 + j] + x[30 + j];
      if (p > best) {
        best = p;
        ids[3] = w;
      }
    }
    age++;
    change *= 0.94;
    if (displayed >= 0 && displayed !== held) {
      const d = displayed - held;
      if (d === 1 && quiet < 7 && age > 5 && age < 85) {
        const err = age - tempo;
        tempo += 0.15 * err;
        variation += 0.15 * (Math.abs(err) - variation);
      } else if (d !== 1) change = 1;
      prior = held;
      held = displayed;
      span = age;
      age = 0;
    }
    quiet = displayed < 0 ? quiet + 1 : 0;
    const power = x[109];
    base += (power - base) * (power > base ? 0.006 : 0.16);
    level += (power - level) * (power < level ? 0.012 : 0.17);
    pause += 0.14 * (x[104] - pause);
    recent += 0.18 * (power - recent);
    let k = 0;
    for (let j = 96; j < 168; j++) data[k++] = signed(x[j]);
    for (const v of [
      age / 42,
      span / 48,
      tempo / 52,
      variation / 24,
      change,
      quiet / 35,
      pause,
      last === displayed ? 1 : 0,
    ])
      data[k++] = byte(v);
    for (const v of [power - level, power - base, power - recent, level - base])
      data[k++] = signed(v * 4);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) data[k++] = byte(Math.sqrt(x[16 + 11 * j + i]));
    data[k++] = byte(x[51]);
    data[k++] = byte(x[52]);
    data[k++] = byte(x[53]);
    // Onset-sensitive energy and innovation. A persistent high energy floor
    // does not have the same meaning as an isolated burst in a quiet room.
    for (let j = 0; j < 16; j++) {
      const v = (spectrum[3 * j] + spectrum[3 * j + 1] + spectrum[3 * j + 2]) / 3;
      data[k++] = signed((v - bands[j]) / 44);
      data[k++] = signed((v - short[j]) / 56);
      data[k++] = signed((v - mean[j]) / 72);
      bands[j] = v;
      short[j] += 0.28 * (v - short[j]);
      mean[j] += 0.03 * (v - mean[j]);
    }
    if (k !== GLOBAL) throw Error('Global input width ' + k);
    for (let s = 0; s < SLOTS; s++) {
      const w = ids[s],
        slot = locate(x, w),
        start = k;
      if (w < 0) {
        data.fill(0, k, k + LOCAL);
        k += LOCAL;
        continue;
      }
      if (slot >= 0) data.set(grid.subarray(slot * 110, slot * 110 + 110), k);
      else data.fill(0, k, k + 110);
      k += 110;
      for (let i = 0; i < 8; i++) data[k++] = byte(Math.sqrt(slot < 0 ? 0 : x[8 + 11 * i + slot]));
      for (let i = 0; i < 3; i++) data[k++] = byte(Math.sqrt(slot < 0 ? 0 : x[168 + 8 * i + slot]));
      for (const lag of taps) {
        const r = history[(t + 28 - lag) % 28];
        const u = locate(r, w);
        data[k++] = byte(Math.sqrt(bit(r, u)));
        data[k++] = byte(Math.sqrt(u < 0 ? 0 : r[19 + u]));
        data[k++] = byte(Math.sqrt(u < 0 ? 0 : r[30 + u]));
        data[k++] = byte(Math.sqrt(u < 0 ? 0 : r[41 + u]));
        data[k++] = byte(Math.sqrt(u < 0 ? 0 : r[85 + u]));
        data[k++] = signed((w - r[3]) / 3);
        data[k++] = byte(r[18]);
      }
      for (const other of [held, prior, lead, x[0], x[1], x[6], x[7]])
        data[k++] = signed((w - other) / 4);
      data[k++] = byte(Number(w === displayed));
      data[k++] = byte(Number(w === held));
      data[k++] = byte(Number(w === prior));
      data[k++] = byte(Number(w === lead));
      if (k - start !== LOCAL) throw Error('Local input width ' + (k - start));
    }
    history[t % 28].set(x);
    t++;
    last = displayed;
    return output;
  };
}
