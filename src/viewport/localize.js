import { flatten } from '../alignment/pointer.js';
import { entire } from '../alignment/global.js';
import { acoustic } from '../audio/acoustic.js';

export function localizer({
  kernel,
  weights: audio,
  global: module,
  scout: { bytes: weights, meta },
  options,
}) {
  return ({ forms }) => {
    const ear = acoustic(kernel, audio);
    const path = (a, b) => entire(module, weights, meta, flatten(forms.slice(a, b + 1)), 0, options);
    const start = (left, right, previous) => {
      if (
        !Number.isInteger(left) ||
        !Number.isInteger(right) ||
        left < 0 ||
        right >= forms.length ||
        left > right
      )
        throw RangeError('Invalid visible interval');
      // Compete with controls that have precisely the same vocabulary and
      // pronunciation counts, but different word order. A vowel match alone
      // should not license a new paragraph.
      const block = forms.slice(left, right + 1);
      const pool = block.slice();
      let seed = 117;
      for (let j = 0; j < 6; j++) {
        const copy = block.slice();
        for (let k = copy.length - 1; k > 0; k--) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const i = seed % (k + 1);
          [copy[i], copy[k]] = [copy[k], copy[i]];
        }
        pool.push(...copy);
      }
      const locate = entire(module, weights, meta, flatten(pool), 0, options);
      const rival =
        previous == null
          ? null
          : path(Math.max(0, previous - 9), Math.min(forms.length - 1, previous + 23));
      ear.reset();
      let tick = 0;
      return (chunk) => {
        const frame = ear.step(chunk);
        if (++tick % 2) return;
        const r = locate(frame),
          other = rival?.(frame);
        if (!r.updated || frame.rms < 0.00008) return;
        let support = 0;
        for (let i = 0; i < block.length; i++) support += r.mass[i];
        return {
          word: left + r.peak,
          mass: r.stable,
          gain: r.logGain,
          phase: r.phase,
          support,
          sil: frame.state[0],
          rival: other?.logGain ?? 0,
        };
      };
    };
    // A short repeated pronunciation is enough to make an otherwise
    // confident full-text alignment ambiguous. Do not perturb unique text.
    let repeats;
    start.repeated = (a, b) => {
      if (!repeats) {
        const keys = forms.map((v) => v[0].join('.'));
        const first = new Map();
        repeats = new Uint8Array(keys.length);
        for (let i = 0; i + 6 <= keys.length; i++) {
          const key = keys.slice(i, i + 6).join('/');
          if (!first.has(key)) first.set(key, i);
          else if (i - first.get(key) >= 6) repeats[i] = repeats[first.get(key)] = 1;
        }
      }
      for (let i = a; i + 5 <= b; i++) if (repeats[i]) return true;
      return false;
    };
    ear.reset();
    return start;
  };
}
