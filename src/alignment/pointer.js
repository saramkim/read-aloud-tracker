// Learned ear-to-text pointer. Both the transition scores and the independent
// location proposal are learned, including effects of neighboring phones.
import { kernel } from '../model/linear.js';
const sigmoid = (v) => 1 / (1 + Math.exp(-v));
const silu = (v) => v * sigmoid(v);

export function layout(bytes, meta) {
  const f = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);
  return kernel(meta.simd, f, meta.tensors, meta.packed);
}
export function flatten(forms) {
  const n = forms.length,
    m = forms.reduce((sum, items) => sum + items[0].length, 0);
  const symbols = new Uint8Array(m),
    flags = new Uint8Array(m);
  const word = new Int32Array(m),
    first = new Int32Array(n),
    progress = new Float64Array(m);
  let at = 0;
  for (let i = 0; i < n; i++) {
    first[i] = at;
    const pron = forms[i][0];
    for (let j = 0; j < pron.length; j++) {
      symbols[at] = pron[j];
      word[at] = i;
      flags[at] = Math.min(j, 6) + 7 * Math.min(pron.length - j - 1, 6);
      progress[at++] = (j + 0.5) / pron.length;
    }
  }
  return { symbols, word, flags, progress, first, n, m };
}

export function textKey(meta, model, graph) {
  const { symbols, flags } = graph;
  const { d } = meta;
  const embed = meta.factor ? null : model.matrix('key');
  const temp = new Float32Array(d);
  return (j) => {
    temp.fill(0);
    for (let s = 0; s < 7; s++) {
      const symbol = s < 6 ? (symbols[j - 3 + s] ?? 0) : flags[j];
      const offset = (s * 50 + symbol) * d;
      for (let u = 0; u < d; u++) temp[u] += model.emb[offset + u];
    }
    if (meta.factor) {
      for (let u = 0; u < d; u++) temp[u] *= 0.35;
      return temp;
    }
    for (let u = 0; u < d; u++) temp[u] = silu(0.35 * temp[u]);
    return embed(temp);
  };
}

export function queries(meta, model) {
  const { d } = meta;
  const embed = model.matrix('input');
  const query = model.matrix('query');
  const bias = model.matrix('level');
  const ih = model.matrix('', 'memory.bias_ih_l0', 'memory.weight_ih_l0');
  const hh = model.matrix('', 'memory.bias_hh_l0', 'memory.weight_hh_l0');
  const state = new Float32Array(2 * d),
    h = state.subarray(d);
  return (x) => {
    const z = embed(x);
    for (let j = 0; j < d; j++) state[j] = z[j] = silu(z[j]);
    const a = ih(z),
      b = hh(h);
    for (let j = 0; j < d; j++) {
      const r = sigmoid(a[j] + b[j]),
        u = sigmoid(a[j + d] + b[j + d]);
      h[j] = u * h[j] + (1 - u) * Math.tanh(a[j + 2 * d] + r * b[j + 2 * d]);
    }
    return { q: query(state), level: bias(state) };
  };
}

export function acousticQuery(meta) {
  const input = new Float32Array(meta.tensors['input.weight'][1][1]);
  return (frame) => {
    let i = 0;
    const vectors = [frame.state, frame.late, frame.now, frame.forecast, frame.progress];
    if (input.length >= 384)
      vectors.push(frame.past, frame.before, frame.after, frame.elapsed, frame.remaining);
    for (const v of vectors)
      for (let j = 0; j < v.length; j++) input[i++] = 0.6 * Math.log1p(800 * v[j]);
    if (input.length === 480) {
      input.set(frame.spectral, i);
      i += frame.spectral.length;
    }
    if (i !== input.length) throw Error('Acoustic input mismatch');
    return input;
  };
}
