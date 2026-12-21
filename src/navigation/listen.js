import { observe } from './observe.js';
import { coordinates } from './coordinates.js';
import { meter } from './meter.js';
import { phrasing } from './phrasing.js';
import { locus } from './locus.js';
import { punctuation } from './punctuation.js';
import { overlaps, comparisons } from './passages.js';
import { counterpart } from './contrast.js';
import { navigator } from './navigator.js';

function correction(raw, w) {
  if ((raw.display ?? -1) === w) return raw;
  // A forecast may change where we point. It cannot assert that the user
  // read a word. Existing evidence still requires full original agreement.
  if (w >= 0) return { display: w, state: 'held', evidence: false };
  return { display: null, state: 'uncertain', evidence: false };
}

function floats(bytes) {
  const data = bytes.byteOffset % 4 ? Uint8Array.from(bytes) : bytes;
  return new Float32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}

export function createListener({ decoder: spec, decoderBytes: bytes, stats, phrasing: script }, open) {
  const embeddings = new Map();
  let at = 0;
  const parts = spec.models.map((model) => {
    const start = at;
    at += model.bytes;
    return { model, weights: floats(bytes.subarray(start, at)), packed: new Map() };
  });
  if (!parts.length || at !== bytes.length) throw Error('Invalid decoder layout');
  const controller = (context, module, observePacket) => {
    const { anchor, words } = context;
    const sample = observe(context),
      locate = coordinates(anchor);
    const spectrum = new Uint8Array(48);
    const extra = meter(context, stats);
    const text = words.map(({ start, end }) =>
      context.source.slice(start, end).toLowerCase().replaceAll('’', "'"),
    );
    const pauses = phrasing(module, script, spec.script, stats, embeddings)(text);
    const models = parts.map((p) => locus(module, p.weights, p.model, p.packed));
    const marks = punctuation(context);
    const choose = navigator(anchor, spec.policy, text);
    // Independent in-memory alternative. Relax jump inhibition only in
    // this shadow path. Its output can never change acoustic feedback.
    const quick = navigator(
      anchor,
      {
        ...spec.policy,
        speed: null,
        guard: null,
        near: 0.08,
        moving: 1,
        advance: 5,
        travel: 3,
        ballast: 1,
        margin: 0.02,
      },
      text,
    );
    const offsets = overlaps(text);
    const compare = offsets ? comparisons(text, offsets) : null;
    const resolve = offsets ? counterpart(text, anchor, offsets, spec.policy.cross) : null;
    return (tick) => {
      const x = sample(tick);
      for (let i = 0; i < 48; i++) spectrum[i] = 112 + 32 * tick.h.spectral[i];
      const row = locate(x, tick.grid, spectrum, words.length);
      row.extra = extra(x, row.ids);
      row.phrasing = pauses(row.ids);
      row.marks = marks;
      row.pitch = tick.h.pitch;
      const y = models[0](row);
      for (let i = 1; i < models.length; i++) {
        const other = models[i](row);
        for (let j = 0; j < y.length; j++) y[j] += other[j];
      }
      if (models.length > 1) for (let j = 0; j < y.length; j++) y[j] /= models.length;
      const w = choose(x, row.ids, y);
      const position = resolve ? resolve(w, x, compare(tick.h)) : w;
      const fast = quick(x, row.ids, y);
      if (tick.t % 20 === 0) {
        const slots = [];
        for (let i = 0; i < 4; i++) {
          slots.push([row.ids[i], y[i], y[21 + 5 * i], y[23 + 5 * i], y[25 + 5 * i], y[41 + 5 * i]]);
        }
        observePacket({
          position,
          fast,
          raw: x[3],
          peaks: [x[0], x[6], x[7]],
          quiet: x[2],
          outside: y[4] + y[5],
          gap: y[6],
          voice: x[105],
          clarity: x[107],
          slots,
        });
      }
      return correction(tick.originalDecision, position);
    };
  };
  return (source, script, anchor, notify) =>
    open(source, script, anchor, (ctx, module) => controller(ctx, module, notify));
}
