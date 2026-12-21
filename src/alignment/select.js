import { disagreement } from './dual.js';
import { choice } from './choice.js';
import { regret } from './regret.js';
import { opportunity } from './opportunity.js';
import { attributes } from './features.js';
import { describe, secondCenter, slotSize } from './occurrences.js';
import { reconcile } from './reconcile.js';
import { aliases } from './ambiguity.js';
function selector(part, prior, config) {
  const observe = attributes(prior, config);
  const { meta, bytes } = part;
  if (meta.slotWidth !== slotSize(config)) throw Error('Wrong selector width');
  const predict = choice(bytes, meta);
  const features = new Float32Array(meta.dim);
  const grid = new Uint8Array(8 * meta.slotWidth);
  return {
    grid,
    read(h, a, b) {
      features.set(observe(h));
      describe(h, h.obs.late, grid);
      return predict(features, grid, a, b);
    },
  };
}

export function decision(spec, primary, secondary, controller, context) {
  const { config, prior, policy } = spec;
  const { words, anchor, forms } = context;
  const left = selector(primary, prior, config);
  const right = selector(secondary, prior, { ...config, scout: null });
  const fuse = reconcile(spec.fusion);
  const original = opportunity(regret(words.length, anchor, policy), policy.stop);
  const guard = aliases(forms, config.aliases);
  const update = controller(context, primary.meta.simd);
  let diff = 0,
    a,
    b,
    p;
  function step(h, t) {
    a = h.slow.peak;
    b = secondCenter(h);
    const { scout: slow, fast, obs } = h;
    diff = disagreement(diff, slow, fast, obs.hold);
    const other = { ...h, scout: null, slow, diff, ratio: (fast.quality - slow.quality) * 5 };
    const u = left.read(h, a, b),
      v = right.read(other, slow.peak, fast.peak);
    p = fuse(a, b, u, slow.peak, fast.peak, v);
    const raw = original(t, a, b, p, obs.quiet);
    const originalDecision = guard(raw, t);
    if (h.feedback) {
      h.feedback(originalDecision);
      h.feedback = null;
    }
    return update({ h, t, a, b, p, u, v, grid: left.grid, raw, originalDecision });
  }
  return step;
}
