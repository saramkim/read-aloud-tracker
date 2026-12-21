import { kernel } from '../model/linear.js';
import { acoustic } from '../audio/acoustic.js';
export function describe(frame, out, scale = 38) {
  let i = 0;
  for (const group of [
    frame.state,
    frame.late,
    frame.now,
    frame.progress,
    frame.past,
    frame.before,
    frame.after,
    frame.elapsed,
  ]) {
    for (const p of group) out[i++] = Math.round(38 * Math.log1p(800 * p)) / scale;
  }
  return out;
}

const width = 64,
  projections = 6;
export const clockInputs = projections * 9 + 7;
const bound = (x) => Math.max(-1, Math.min(1, x));
const norm = (v) => 1 / Math.sqrt(v.reduce((a, b) => a + b * b, 0) + 1e-20);

// Encode a word as a phonetic boundary with 10 phones on each side.
// Cache lazily so the size of the book does not determine the first paint.
export function wordKeys(module, f) {
  const l = 96 * 16,
    mid = l + 224 * 337;
  if (f.length !== mid + width * 225) throw Error('Incompatible boundary model');
  const { matrix } = kernel(module, f, {
    'hidden.weight': [l, [224, 336]],
    'hidden.bias': [l + 224 * 336, [224]],
    'out.weight': [mid, [width, 224]],
    'out.bias': [mid + width * 224, [width]],
  });
  const project = matrix('hidden'),
    read = matrix('out');
  return (forms) => {
    const start = [0],
      symbols = [];
    for (const form of forms) {
      for (let i = 0; i < form.length; i++) symbols.push(form[i] + (i === 0 ? 40 : 0));
      start.push(symbols.length);
    }
    const cache = [],
      x = new Float32Array(336);
    return (i) => {
      if (i < 0 || i >= forms.length) return;
      if (cache[i]) return cache[i];
      for (let j = 0; j <= 20; j++) {
        const sym = j === 20 ? 80 + Math.min(15, forms[i].length) : (symbols[start[i] + j - 10] ?? 0);
        x.set(f.subarray(sym * 16, sym * 16 + 16), j * 16);
      }
      const h = project(x);
      for (let j = 0; j < h.length; j++) h[j] /= 1 + Math.exp(-h[j]);
      const y = read(h).slice(),
        a = norm(y);
      for (let j = 0; j < y.length; j++) y[j] *= a;
      return (cache[i] = y);
    };
  };
}

// The six queries estimate different times from the very same prefix.
// A blank is an ordinary competing class. Nothing in this layer advances
// the decoder or emits evidence.
function matching(forms, encode, model) {
  const key = encode(forms),
    predict = model();
  const row = new Float32Array(clockInputs);
  function match(x, center, alternate) {
    const logits = predict(x, true);
    if (alternate != null) match.alternate = read(logits, alternate).slice();
    return read(logits, center);
  }
  function read(logits, center) {
    let i = 0;
    for (let h = 0; h < projections; h++) {
      const z = logits.subarray(h * 65, h * 65 + 64),
        scale = 22 * norm(z);
      const silence = logits[h * 65 + 64];
      let peak = -40;
      for (let k = center - 3; k <= center + 3; k++) {
        const y = key(k);
        let s = 0;
        if (y) for (let j = 0; j < width; j++) s += z[j] * y[j];
        const v = y ? s * scale : -40;
        row[i++] = v;
        peak = Math.max(peak, v);
      }
      for (let j = i - 7; j < i; j++) row[j] = bound((row[j] - peak + 4) / 5);
      row[i++] = bound((peak - 11) / 9);
      row[i++] = bound((silence - peak) / 8);
    }
    for (let k = center - 3; k <= center + 3; k++) row[i++] = Math.min(1, (forms[k]?.length ?? 0) / 9);
    for (let j = 0; j < i; j++) row[j] = Math.round(row[j] * 126) / 126;
    return row;
  }
  return match;
}

export function createClock(model, weights, module, acousticWeights, parts) {
  const encode = wordKeys(module, weights);
  return (parsed) => {
    const forms = parsed.forms.map(([v]) => v);
    const key = encode(forms);
    const make = () => matching(forms, () => key, model);
    let ear,
      staged = false;
    const x = new Float32Array(336);
    // A shifted projection and the normal one use distinct recurrent
    // states, but can sample a single continuous acoustic stream. During
    // scroll arbitration the normal one consumes the entire 40 ms.
    function branch(offset) {
      const match = make();
      function sync(pcm, center, alternate) {
        let f;
        ear ??= acoustic(parts.kernel, acousticWeights);
        for (let i = offset || staged ? 320 : 0; i < 640; i += 160)
          f = ear.step(pcm.subarray(i, i + 160));
        staged = offset;
        const out = match(describe(f, x), center, alternate);
        sync.frame = f;
        sync.alternate = match.alternate;
        return out;
      }
      sync.forms = forms;
      return sync;
    }
    const sync = branch(false);

    sync.offset = () => branch(true);
    return sync;
  };
}
