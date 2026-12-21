// Cross-correlate retained acoustic measurements at the same text occurrence.
// A proposal can pass from one path to the other without losing that history.
import { layout } from './pointer.js';
import { softmax } from '../audio/acoustic.js';
import { SIZE as BASIC, SLOTS } from './occurrences.js';

const sigmoid = (x) => 1 / (1 + Math.exp(-x));
function silu(v) {
  for (let i = 0; i < v.length; i++) v[i] *= sigmoid(v[i]);
  return v;
}

export function choice(bytes, meta) {
  const { lags, heads = 3, slotWidth: SIZE = BASIC } = meta;
  const model = layout(bytes, meta);
  const input = model.matrix('input');
  const ih = model.matrix('', 'memory.bias_ih_l0', 'memory.weight_ih_l0');
  const hh = model.matrix('', 'memory.bias_hh_l0', 'memory.weight_hh_l0');
  const read = model.matrix('readout');
  const ctx = model.matrix('context');
  const measure = model.matrix('measure');
  const fuse = model.matrix('fuse');
  const score = model.matrix('score');
  const state = new Float32Array(80 + 64),
    memory = state.subarray(80);
  const local = new Float32Array(SIZE),
    taps = new Float32Array((lags.length + 1) * 20);
  const output = new Float32Array(heads * 11);
  const tape = Array.from({ length: 1 + Math.max(0, ...lags) }, () => ({
    a: -10,
    b: -10,
    keys: Array.from({ length: SLOTS }, () => new Float32Array(20)),
  }));
  let t = 0;
  return (features, grid, a, b) => {
    if (grid?.length !== SIZE * SLOTS) throw Error('Expected occurrence measurements');
    const z = silu(input(features));
    state.set(z);
    const left = ih(z),
      right = hh(memory);
    for (let i = 0; i < 64; i++) {
      const r = sigmoid(left[i] + right[i]),
        u = sigmoid(left[i + 64] + right[i + 64]);
      memory[i] = u * memory[i] + (1 - u) * Math.tanh(left[i + 128] + r * right[i + 128]);
    }
    const q = ctx(silu(read(state)));
    const row = tape[t % tape.length];
    row.a = a;
    row.b = b;
    output.fill(-60);
    for (let s = 0; s < SLOTS; s++) {
      if (!grid[s * SIZE]) continue;
      const w = (s < 4 ? a : b) + (s % 4) - 1;
      for (let i = 0; i < SIZE; i++) local[i] = grid[s * SIZE + i] / 255;
      const current = row.keys[s];
      current.set(silu(measure(local)));
      taps.set(current);
      for (let j = 0; j < lags.length; j++) {
        const old = tape[(t + tape.length - lags[j]) % tape.length];
        const x = w - old.a + 1,
          y = w - old.b + 1;
        const k = x >= 0 && x < 4 ? x : y >= 0 && y < 4 ? y + 4 : -1;
        if (k < 0) taps.fill(0, (j + 1) * 20, (j + 2) * 20);
        else taps.set(old.keys[k], (j + 1) * 20);
      }
      const word = silu(fuse(taps));
      const raw = score(word);
      for (let j = 0; j < heads; j++) {
        let dot = 0;
        for (let k = 0; k < 24; k++) dot += word[k] * q[j * 24 + k];
        output[j * 11 + s] = dot * 0.22 + raw[j] + q[heads * 24 + 4 * j];
      }
    }
    for (let j = 0; j < heads; j++) {
      for (let u = 0; u < 3; u++) output[j * 11 + 8 + u] = q[heads * 24 + 1 + 4 * j + u];
      softmax(output.subarray(11 * j, 11 * j + 11));
    }
    t++;
    return output;
  };
}
