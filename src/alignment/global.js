// Commute the dot product with the sum in the text embedding. At each hop
// 350 keys suffice even if the book has a million phone occurrences. The
// dynamic program itself still has linear time and space in the script.
import { layout, queries, acousticQuery } from './pointer.js';

export function entire(module, bytes, meta, text, anchor, options = {}) {
  if (!meta.factor || meta.d !== meta.k * 3) throw Error('An additive text model is required');
  const { k } = meta,
    { m, n, first, symbols, flags, progress } = text;
  const { seed = 0.0001, power = 1, scale = 1, uniform = false } = options;
  const model = layout(bytes, meta);
  const encode = queries(meta, model);
  const input = acousticQuery(meta);
  const wasm = new WebAssembly.Instance(module).exports;
  const { memory } = wasm;
  const offset = wasm.heap();
  const required = offset + (n + 1) * 4 + m * 2 + 16 + 8 * (m * 2 + 3 * n + 7);
  const growth = Math.ceil((required - memory.buffer.byteLength) / 65536);
  if (growth > 0) memory.grow(growth);
  let pos = offset;
  function take(type, len) {
    const start = pos;
    pos += type.BYTES_PER_ELEMENT * len;
    return new type(memory.buffer, start, len);
  }
  const indices = take(Uint32Array, n + 1);
  const padded = take(Uint8Array, m + 5);
  const tags = take(Uint8Array, m);
  pos = 8 * Math.ceil(pos / 8);
  let old = take(Float64Array, m),
    fresh = take(Float64Array, m);
  const mass = take(Float64Array, n);
  const gap = take(Float64Array, n),
    exit = take(Float64Array, n);
  const aux = take(Float64Array, 7);
  indices.set(first);
  indices[n] = m;
  padded.set(symbols, 3);
  tags.set(flags);
  if (flags.some((x) => x < 0 || x >= 50) || symbols.some((x) => x < 1 || x >= 50))
    throw RangeError('Invalid text code');
  old.fill((uniform ? 1 : 0.03) / m);
  if (!uniform) old[first[anchor]] += 0.97;
  const table = new Float32Array(memory.buffer, wasm.table(), 2 * (2 * 48 * 128 + 1));
  const scores = new Float32Array(memory.buffer, wasm.scores(), 350 * 4);
  let r = 0;
  for (const exponent of [power, scale]) {
    for (let j = -48 * 128; j <= 48 * 128; j++)
      table[r++] = Math.exp(exponent * 7 * Math.tanh(j / (7 * 128)));
  }
  const factor = 0.35 / Math.sqrt(k);
  const project = model.project(k);
  const result = { old, mass, exit, gap, peak: anchor, global: true, updated: false };
  const forget = 0.78;
  let quiet = 0,
    initial = true,
    surprise = 0;
  return (frame) => {
    const { q, level } = encode(input(frame));
    quiet = frame.state[0] > 0.8 || frame.rms < 0.00008 ? quiet + 1 : 0;
    if (quiet >= 6) {
      result.updated = false;
      return result;
    }
    project(q, level, factor, scores);
    const peak = wasm.advance(
      n,
      indices.byteOffset,
      padded.byteOffset,
      tags.byteOffset,
      old.byteOffset,
      fresh.byteOffset,
      mass.byteOffset,
      gap.byteOffset,
      exit.byteOffset,
      aux.byteOffset,
      seed / m,
      frame.state[0],
      Number(initial),
    );
    const [total, free, boundary] = aux;
    if (!(total > 0 && Number.isFinite(total))) throw Error('Invalid global mass');
    let phase = 0;
    for (let j = indices[peak]; j < indices[peak + 1]; j++) phase += progress[j] * fresh[j];
    const similarity = Math.log(aux[3] + 1e-8);
    const strength = Math.log(aux[5] + 1e-8);
    const response = Math.log(aux[6] + 1e-8);
    const contradiction = 0.62 * (0.35 * strength - similarity) - 0.58 * response - 0.25;
    surprise = Math.max(0, forget * surprise + (quiet ? 0 : Math.max(-3, Math.min(2, contradiction))));
    Object.assign(result, {
      peak,
      stable: mass[peak],
      phase: phase / mass[peak],
      boundary,
      probe: { similarity, strength, response, surprise, arrival: aux[4] },
      logGain: Math.log((total * m) / free),
      updated: true,
      old: fresh,
      previous: initial ? null : old,
    });
    const swap = old;
    old = fresh;
    fresh = swap;
    initial = false;
    return result;
  };
}
