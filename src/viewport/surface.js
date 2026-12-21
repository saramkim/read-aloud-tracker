import { flatten } from '../alignment/pointer.js';
import { entire } from '../alignment/global.js';
import { acoustic } from '../audio/acoustic.js';
import { describe, wordKeys } from '../timing/clock.js';
import { decide } from '../model/convolution.js';

export const channels = 32;
const quant = (x) => Math.round(120 * Math.min(1, Math.max(-1, x)));
const phone = (p) => quant(Math.log1p(800 * p) / 3.5 - 1);

export function viewport(scan, filter) {
  return (script) => {
    const locate = scan(script);
    return ([a, b]) => decide(locate(a, b), filter(b - a + 1), a, b);
  };
}

// Expose the complete likelihood surface over the new viewport. A word
// remains a hypothesis even if none of the individual decoder peaks ever
// nominated it. Each column is a printed occurrence, in reading order.
export function surface(
  build,
  weights,
  { simd, global: module, scout: { bytes: scout, meta }, options, kernel },
  earWeights,
) {
  const encode = wordKeys(simd, weights);
  return (parsed) => {
    const { forms } = parsed;
    const key = encode(forms.map(([v]) => v));
    const ear = acoustic(kernel, earWeights);
    return (a, b) => {
      const width = b - a + 1;
      const text = flatten(forms.slice(a, b + 1));
      const tracker = entire(module, scout, meta, text, 0, options);
      const model = build();
      const codes = Array.from({ length: width }, (_, i) => key(a + i));
      const x = new Float32Array(336),
        values = new Float32Array(width);
      const out = new Int8Array(width * channels);
      ear.reset();
      return (pcm) => {
        let frame, dp;
        for (let i = 0; i < 640; i += 160) {
          frame = ear.step(pcm.subarray(i, i + 160));
          if (i % 320) dp = tracker(frame);
        }
        const z = model(describe(frame, x), true);
        for (let h = 0; h < 6; h++) {
          const k = 65 * h;
          let norm = 1e-20,
            peak = -Infinity;
          for (let j = 0; j < 64; j++) norm += z[k + j] ** 2;
          const scale = 22 / Math.sqrt(norm);
          for (let i = 0; i < width; i++) {
            const code = codes[i];
            let dot = 0;
            for (let j = 0; j < 64; j++) dot += z[k + j] * code[j];
            peak = Math.max(peak, (values[i] = dot * scale));
          }
          const silent = quant((z[k + 64] - peak) / 8);
          for (let i = 0; i < width; i++) {
            const j = i * channels;
            out[j + h] = quant((values[i] - 8) / 11);
            out[j + h + 6] = quant((values[i] - peak + 5) / 6);
            if (h === 0 || h === 3) out[j + 12 + h / 3] = silent;
          }
        }
        for (let i = 0; i < width; i++) {
          const phones = forms[i + a][0];
          let j = i * channels + 14;
          for (const p of [frame.late, frame.now, frame.forecast]) {
            out[j++] = phone(p[phones[0]]);
            out[j++] = phone(p[phones.at(-1)]);
          }
          const mass = dp.mass[i],
            ratio = 1 / (mass + 1e-9);
          out[j++] = quant(Math.log((mass + 1e-7) / (1.0000001 - mass)) / 10);
          out[j++] = quant(Math.sqrt(mass));
          out[j++] = quant(1 + Math.log((mass + 1e-7) / (dp.mass[dp.peak] + 1e-7)) / 5);
          out[j++] = quant((dp.logGain ?? 0) / 5);
          out[j++] = quant(i === dp.peak ? (dp.phase ?? 0) : 0);
          out[j++] = quant(dp.gap[i] * ratio);
          out[j++] = quant(dp.exit[i] * ratio);
          out[j++] = phone(frame.state[0]);
          out[j++] = phone(frame.now[0]);
          out[j++] = phone(frame.forecast[0]);
          out[j++] = quant((phones.length - 4) / 5);
          out[j++] = dp.updated ? 120 : 0;
        }
        return out;
      };
    };
  };
}
