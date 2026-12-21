// Full text is available at open, no acoustic input. The point before
// each occurrence sees six printed words on either side of the boundary.
import { kernel } from '../model/linear.js';

const byte = (x) => Math.round(255 * Math.max(0, Math.min(1, x)));
export function phrasing(module, weights, spec, stats, packed = new Map()) {
  const ids = new Map(
    Object.keys(stats.terms)
      .sort()
      .map((w, j) => [w, j + 1]),
  );
  if (ids.size + 1 !== spec.vocab) throw Error('Unexpected vocabulary');
  const net = kernel(module, weights, spec.tensors, packed);
  const embed = weights.subarray(spec.tensors['lookup.weight'][0]);
  const layer = net.matrix('layer'),
    head = net.matrix('head');
  const unknown = embed.subarray(0, 12);
  return (words) => {
    const tokens = words.map((w) => {
      const j = ids.get(w) ?? 0;
      return embed.subarray(j * 12, j * 12 + 12);
    });
    const features = new Uint8Array(4 * words.length + 12);
    const x = new Float32Array(144);
    for (let i = 0; i < tokens.length; i++) {
      for (let j = 0; j < 12; j++) x.set(tokens[i + j - 6] ?? unknown, j * 12);
      const h = layer(x);
      for (let k = 0; k < h.length; k++) h[k] /= 1 + Math.exp(-h[k]);
      const y = head(h);
      const p = 4 * (i + 1);
      for (let j = 0; j < 3; j++) features[p + j] = byte(Math.sqrt(1 / (1 + Math.exp(-y[j]))));
      features[p + 3] = byte(0.5 + 0.6 * y[3]);
    }
    const out = new Uint8Array(64);
    return (selected) => {
      for (let i = 0; i < 4; i++) {
        const w = selected[i];
        if (w < 0) out.fill(0, 16 * i, 16 * i + 16);
        else out.set(features.subarray(4 * w, 4 * w + 16), 16 * i);
      }
      return out;
    };
  };
}
