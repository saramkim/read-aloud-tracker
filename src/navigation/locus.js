import { kernel } from '../model/linear.js';
import { softmax } from '../audio/acoustic.js';
import { GLOBAL, LOCAL, SLOTS, STRIDE } from './coordinates.js';

const silu = (x) => x / (1 + Math.exp(-x));
function activate(a) {
  for (let i = 0; i < a.length; i++) a[i] = silu(a[i]);
  return a;
}

// Three distributions with seven outcomes each and two sets of five
// timing scores per candidate word.
const outputs = 3 * 7 + 2 * 5 * SLOTS;
export function locus(module, weights, spec, packed = new Map()) {
  const net = kernel(module, weights, spec.tensors, packed);
  const frame = net.matrix('frame'),
    local = net.matrix('local'),
    word = net.matrix('word');
  const joint = net.matrix('joint'),
    frame2 = net.matrix('frame2');
  const score = net.matrix('score'),
    rest = net.matrix('rest');
  const offset = 144;
  const base = new Float32Array(offset + 64);
  const z = Array.from({ length: SLOTS }, () => new Float32Array(64));
  const input = new Float32Array(STRIDE),
    mix = new Float32Array(64);
  const out = new Float32Array(outputs);
  const interaction = net.matrix('interact');
  const cross = new Float32Array(128);
  const heads = [out.subarray(0, 7), out.subarray(7, 14), out.subarray(14, 21)];
  const extended = new Float32Array(LOCAL + 48 + (spec.phrasing ? 16 : 0) + (spec.marks ?? 0));
  const ears = new Float32Array(GLOBAL + 64);
  return ({ data, ids, extra, pitch, phrasing, marks }) => {
    for (let i = 0; i < input.length; i++) input[i] = data[i] / 127.5 - 1;
    ears.set(input.subarray(0, GLOBAL));
    for (let i = 0; i < 64; i++) ears[GLOBAL + i] = pitch[i] / 127.5 - 1;
    base.set(activate(frame(ears)));
    base.fill(-Infinity, offset);
    for (let j = 0; j < SLOTS; j++) {
      extended.set(input.subarray(GLOBAL + j * LOCAL, GLOBAL + (j + 1) * LOCAL));
      for (let i = 0; i < 48; i++) extended[LOCAL + i] = extra[48 * j + i] / 127.5 - 1;
      if (spec.phrasing)
        for (let i = 0; i < 16; i++) extended[LOCAL + 48 + i] = phrasing[16 * j + i] / 127.5 - 1;
      if (spec.marks) {
        const w = ids[j];
        for (let i = 0; i < 8; i++) {
          const v = w < 0 ? 0 : (marks?.[w - 4 + i] ?? 0);
          extended[LOCAL + 64 + i] = Math.max(0, v - 1) * (2 / 3) - 1;
        }
      }
      const a = activate(word(activate(local(extended))));
      z[j].set(a);
      for (let i = 0; i < 64; i++) base[offset + i] = Math.max(base[offset + i], a[i]);
    }
    base.set(z[0], 80);
    const vector = activate(joint(base));
    const h = frame2(vector);
    const residue = rest(h);
    for (let j = 0; j < SLOTS; j++) {
      for (let i = 0; i < 64; i++) {
        cross[i] = h[i] + 2 * z[j][i];
        cross[i + 64] = 0.25 * h[i] * z[j][i];
      }
      const residual = activate(interaction(cross));
      for (let i = 0; i < 64; i++) mix[i] = silu(cross[i] + 0.6 * residual[i]);
      const raw = score(mix);
      for (let k = 0; k < 3; k++) heads[k][j] = ids[j] < 0 ? -60 : raw[k];
      for (let k = 0; k < 5; k++) out[21 + j * 5 + k] = 1 / (1 + Math.exp(-raw[k + 3]));
      for (let k = 0; k < 5; k++) out[41 + j * 5 + k] = 1 / (1 + Math.exp(-raw[k + 8]));
      if (spec.cuts) {
        // Bucket zero is outside the transition. Integrate the survival
        // tail at each matching horizon; preserve the independent heads.
        const bins = raw.subarray(13);
        softmax(bins);
        let risk = 0;
        for (let k = bins.length - 1; k >= 6; k--) {
          risk += bins[k];
          const q = k === 12 ? 41 + j * 5 : k === 10 ? 21 + j * 5 : k === 6 ? 22 + j * 5 : -1;
          if (q >= 0) out[q] = 0.5 * (out[q] + risk);
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      heads[i].set(residue.subarray(i * 3, i * 3 + 3), 4);
      softmax(heads[i]);
    }
    return out;
  };
}
