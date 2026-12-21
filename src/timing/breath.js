import { Spectrum } from '../audio/acoustic.js';

// Two completed spectra per 20 ms decision.
// The first frame initializes the running mean. No lookahead or noise
// calibration period. The returned vector is valid until the next step.
export function interruptions(network) {
  const spectrum = new Spectrum();
  const mean = new Float32Array(48),
    x = new Float32Array(144);
  const classify = network();
  let warm = false;
  return (pcm) => {
    if (pcm.length !== 320) throw RangeError('Expected 20 ms');
    const last = spectrum.step(pcm.subarray(0, 160));
    for (let i = 0; i < 48; i++) x[96 + i] = (last[i] - 122) / 40;
    const frame = spectrum.step(pcm.subarray(160));
    for (let i = 0; i < 48; i++) {
      const v = (frame[i] - 122) / 40;
      mean[i] = warm ? mean[i] + 0.033 * (v - mean[i]) : v;
      x[i] = v;
      x[i + 48] = v - mean[i];
      x[i + 96] = v - x[i + 96];
    }
    warm = true;
    return classify(x);
  };
}
