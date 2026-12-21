import { features } from './context.js';

// A fixed-size, causal record. The eight slots are occurrences, not ranks.
// Arrays borrowed from the filters are only valid in the current callback.
export const WIDTH = 192;
export const states = ['reading', 'held', 'silent', 'off_text', 'uncertain'];

export function observe(context) {
  const probe = features(context);
  const x = new Float32Array(WIDTH);
  return ({ h, t, a, b, p, u, v, raw }) => {
    x[0] = a;
    x[1] = b;
    x[2] = h.obs.quiet;
    x[3] = raw.display ?? -1;
    x[4] = states.indexOf(raw.state);
    x[5] = Number(raw.evidence);
    x[6] = h.fast.peak;
    x[7] = h.scout.peak;
    x.set(p, 8);
    x.set(probe(h, t, raw), 96);
    for (let i = 0; i < 8; i++) {
      const k = (i < 4 ? a : b) + (i % 4) - 1;
      const d = k - h.scout.peak + 1,
        f = k - h.fast.peak + 1;
      const j = d >= 0 && d < 4 ? d : f >= 0 && f < 4 ? f + 4 : -1;
      x[168 + i] = u[11 + i];
      x[176 + i] = j < 0 ? 0 : v[11 + j];
      x[184 + i] = j < 0 ? 0 : v[j];
    }
    return x;
  };
}
