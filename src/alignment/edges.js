// A second opinion about time. This scorer sees a fixed pronunciation
// window and the acoustic prefix only. It receives neither text indices as
// inputs to the network nor a predicted location from either decoder.
import { layout, acousticQuery } from './pointer.js';
import { softmax } from '../audio/acoustic.js';

export const EDGE_SIZE = 42;
const CODE = 16,
  KEY = 96,
  WIDTH = 128;
function silu(x) {
  for (let i = 0; i < x.length; i++) x[i] /= 1 + Math.exp(-x[i]);
  return x;
}

export function contextWindow(forms, i) {
  const before = forms[i - 1]?.[0],
    now = forms[i][0],
    next = forms[i + 1]?.[0];
  const result = new Uint8Array(CODE);
  if (before) result.set(before.subarray(-4), 4 - Math.min(4, before.length));
  result.set(now.subarray(0, 6), 4);
  result.set(now.subarray(-2), 12 - Math.min(2, now.length));
  if (next) result.set(next.subarray(0, 4), 12);
  return result;
}

export function edges(bytes, meta, forms) {
  const { matrix } = layout(bytes, meta);
  const params = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  const variables = meta.tensors;
  const table = params.subarray(variables['phones.weight'][0]);
  const input = matrix('input');
  const inputs = acousticQuery(meta);
  const layers = meta.taps.map((lags, i) => {
    const predict = matrix('past.' + i);
    const data = new Float32Array(WIDTH * lags.length);
    const trace = Array.from({ length: Math.max(...lags) + 1 }, () => new Float32Array(WIDTH));
    let now = 0;
    return (x) => {
      trace[now].set(x);
      for (let k = 0; k < lags.length; k++)
        data.set(trace[(now + trace.length - lags[k]) % trace.length], k * WIDTH);
      const y = predict(data);
      for (let j = 0; j < WIDTH; j++) y[j] += 0.55 * x[j];
      now = (now + 1) % trace.length;
      return silu(y);
    };
  });
  const audio = matrix('audio'),
    code = matrix('code'),
    text = matrix('text');
  const fuse = matrix('fuse'),
    output = matrix('output');
  const embedding = new Float32Array(CODE * 8),
    mixed = new Float32Array(KEY * 2);
  const keys = new Map();
  let sound,
    frameNumber = 0;
  function encode(phones) {
    for (let j = 0; j < CODE; j++) {
      const offset = phones[j] * 8;
      for (let k = 0; k < 8; k++) embedding[8 * j + k] = table[offset + k];
    }
    return text(silu(code(embedding)));
  }
  function hear(x) {
    frameNumber++;
    let h = silu(input(x));
    for (const layer of layers) h = layer(h);
    sound = audio(h);
  }
  function combine(v) {
    for (let j = 0; j < KEY; j++) {
      mixed[j] = v[j] * sound[j];
      mixed[j + KEY] = v[j] + sound[j];
    }
    const scores = output(silu(fuse(mixed)));
    if (scores.length !== EDGE_SIZE) throw Error('Relative time head shape');
    for (let j = 0; j < scores.length; j += 6) softmax(scores.subarray(j, j + 6));
    return scores;
  }
  function at(i) {
    let key = keys.get(i);
    if (!key) {
      key = { vector: encode(contextWindow(forms, i)).slice() };
      if (keys.size >= 96) keys.delete(keys.keys().next().value);
      keys.set(i, key);
    }
    if (!meta.shared) return combine(key.vector);
    // The same word can be proposed by both selectors on one tick.
    // A fresh acoustic frame invalidates all such scores at once.
    if (key.stamp !== frameNumber) {
      key.scores ??= new Float32Array(EDGE_SIZE);
      key.scores.set(combine(key.vector));
      key.stamp = frameNumber;
    }
    return key.scores;
  }
  function step(frame) {
    hear(inputs(frame));
    return at;
  }
  return { step, hear, encode, combine };
}
