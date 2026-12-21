// Exact learned propagation inside each active range. Newly introduced ranges
// can recover a bounded number of past queries without needing an audio buffer.
import { layout, queries, textKey, acousticQuery } from './pointer.js';

export function sparsePointer(bytes, meta, text, anchor, options = {}) {
  const { k } = meta,
    { m, n, word, progress, first } = text;
  const { seed = 0.0001, power = 1, scale = 1, history = 22, weight = 0.55, capacity = 3072 } = options;
  const model = layout(bytes, meta);
  const embed = textKey(meta, model, text);
  const encode = queries(meta, model);
  const input = acousticQuery(meta);
  const factor = 1 / Math.sqrt(k);
  const mass = new Float64Array(n),
    alpha = new Float64Array(m);
  const enabled = new Uint8Array(n);
  const keys = new Map();
  const past = [];
  let quiet = 0,
    words = [],
    range = [],
    live = null;
  const previous = { peak: anchor, mass, old: alpha, updated: false };
  function key(i) {
    let v = keys.get(i);
    if (!v) {
      v = embed(i).slice();
      keys.set(i, v);
      if (keys.size > capacity) keys.delete(keys.keys().next().value);
    }
    return v;
  }
  function dot(q, level, v, j) {
    let sum = 0;
    for (let y = j * k, stop = y + k; y < stop; y++) sum += q[y] * v[y];
    return Math.fround(7 * Math.tanh((sum * factor + level[j]) / 7));
  }
  const tmp = { sum: 0, free: 0 };
  function apply({ q, level, leak }, a, b, norm, warm) {
    let one = 0,
      two = 0,
      three = 0;
    for (let j = a; j < b; j++) {
      const old = alpha[j],
        v = key(j);
      const stay = Math.exp(dot(q, level, v, 0) * power);
      const move = 0.32 * Math.exp(dot(q, level, v, 1) * power);
      const reset = Math.exp(dot(q, level, v, 2) * scale);
      const out = stay * old + move * (one + 0.04 * two + 0.003 * three) + reset * leak;
      three = two;
      two = one;
      one = old;
      if (warm) {
        alpha[j] = Math.min(8, out * norm);
      } else {
        alpha[j] = out;
        mass[word[j]] += out;
        tmp.sum += out;
        tmp.free += stay + move;
      }
    }
  }
  function replace(active) {
    for (const i of active) enabled[i] = 2;
    for (const i of words) {
      if (enabled[i] === 2) {
        enabled[i] = 1;
        continue;
      }
      enabled[i] = 0;
      alpha.fill(0, first[i], first[i + 1] ?? m);
      mass[i] = 0;
    }
    const fresh = [];
    range = [];
    let count = 0;
    for (const i of active) {
      const a = first[i],
        b = first[i + 1] ?? m;
      if (range.length && range.at(-1)[1] === a) range.at(-1)[1] = b;
      else range.push([a, b]);
      count += b - a;
      if (enabled[i] === 2) {
        if (fresh.length && fresh.at(-1)[1] === a) fresh.at(-1)[1] = b;
        else fresh.push([a, b]);
        enabled[i] = 1;
      }
    }
    if (!live) {
      for (const [a, b] of range) alpha.fill(0.03 / count, a, b);
      alpha[first[anchor]] += 0.97;
    } else if (history && weight) {
      for (const [a, b] of fresh) {
        if (b - a < 10) continue;
        for (const step of past) apply(step, a, b, step.norm, true);
        for (let j = a; j < b; j++) alpha[j] *= weight;
      }
    }
    live = { count };
    words = active;
  }
  return (frame, active) => {
    const { q, level } = encode(input(frame));
    quiet = frame.state[0] > 0.8 || frame.rms < 0.00008 ? quiet + 1 : 0;
    if (quiet >= 6) {
      previous.updated = false;
      return previous;
    }
    if (words !== active) replace(active);
    for (const i of active) mass[i] = 0;
    tmp.sum = tmp.free = 0;
    const leak = seed / live.count;
    const step = { q, level, leak };
    for (const [a, b] of range) apply(step, a, b, 1, false);
    const { sum, free } = tmp;
    if (!(sum > 0 && Number.isFinite(sum))) throw Error('Pointer mass');
    let peak = 0,
      best = anchor;
    for (const i of words) {
      if (mass[i] > peak) {
        peak = mass[i];
        best = i;
      }
      mass[i] /= sum;
    }
    let phase = 0;
    for (const [a, b] of range) {
      for (let i = a; i < b; i++) {
        if (word[i] === best) phase += progress[i] * alpha[i];
        alpha[i] /= sum;
      }
    }
    if (history) {
      past.push({ q: q.slice(), level: level.slice(), leak, norm: 1 / sum });
      if (past.length > history) past.shift();
    }
    Object.assign(previous, {
      peak: best,
      stable: peak / sum,
      phase: phase / peak,
      updated: true,
      ranges: range,
      words,
      logGain: Math.log((sum * live.count) / free),
    });
    return previous;
  };
}
