// Causal vocal effort, voicing and pitch evolution. Decimate to 4 kHz.
// This deliberately estimates a soft periodicity, not a reliable pitch
// for unvoiced speech. No speaker ID and no future normalization.
export const SOUND = 64;
const byte = (x) => Math.round(255 * Math.max(0, Math.min(1, x)));
const signed = (x) => byte(0.5 + 0.5 * x);
const lags = [0, 3, 8, 18, 34, 62];

export function prosody() {
  const ring = new Float32Array(160);
  const corr = new Float32Array(66);
  const past = Array.from({ length: 63 }, () => new Uint8Array(8));
  const out = new Uint8Array(SOUND);
  let t = 0,
    dc = 0,
    scale = 4.9,
    local = 4.9,
    variation = 0.25;
  let peak = -4,
    floor = -8,
    energy = -5,
    smooth = -5,
    sustain = 0;
  let voiced = 0,
    pause = 0,
    recent = 0,
    noise = 0,
    last = 0,
    prior = 0;
  return (samples) => {
    let power = 0,
      diff = 0,
      flips = 0;
    ring.copyWithin(0, 40);
    for (let i = 0; i < 40; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        const a = samples[4 * i + j] / 32768;
        power += a * a;
        diff += (a - prior) ** 2;
        if (a < 0 !== prior < 0) flips++;
        prior = a;
        sum += a;
      }
      dc += 0.025 * (0.25 * sum - dc);
      ring[120 + i] = 0.25 * sum - dc;
    }
    let a = 0,
      b = 0;
    for (let i = 64; i < 160; i++) a += ring[i] * ring[i];
    b = a;
    let best = 0,
      lag = 10;
    for (let k = 1; k <= 64; k++) {
      b += ring[64 - k] ** 2 - ring[160 - k] ** 2;
      if (k < 9) continue;
      let z = 0;
      for (let j = 64; j < 160; j++) z += ring[j] * ring[j - k];
      corr[k] = z / Math.sqrt(1e-11 + Math.max(0, a * b));
      if (k < 11 || corr[k - 1] < corr[k - 2] || corr[k - 1] < corr[k]) continue;
      const here = corr[k - 1] * (1 - 0.0025 * k);
      if (here > best) {
        best = here;
        lag = k - 1;
      }
    }
    const l = corr[lag - 1],
      c = corr[lag],
      r = corr[lag + 1];
    const refined = lag + Math.min(0.5, Math.max(-0.5, (0.5 * (r - l)) / Math.max(1e-6, 2 * c - l - r)));
    const pitch = Math.log(4000 / refined);
    const log = 0.5 * Math.log(1e-10 + power / 160);
    const trust = Math.max(0, Math.min(1, 3 * (best - 0.35))) * Math.max(0, Math.min(1, log - peak + 3));
    scale += 0.009 * trust * (pitch - scale);
    local += 0.13 * trust * (pitch - local);
    variation += 0.022 * trust * (Math.abs(pitch - scale) - variation);
    peak += (log - peak) * (log > peak ? 0.16 : 0.005);
    floor += (log - floor) * (log < floor ? 0.12 : 0.007);
    smooth += 0.22 * (log - smooth);
    energy += 0.022 * (log - energy);
    const loud = Math.max(0, Math.min(1, (log - floor) / Math.max(1, peak - floor)));
    pause = loud < 0.24 ? pause + 1 : 0;
    voiced += 0.1 * (trust - voiced);
    sustain = trust > 0.42 ? sustain + 1 : 0;
    recent += 0.07 * (loud - recent);
    const tilt = Math.sqrt(diff / (power + 1e-9));
    noise += 0.08 * (tilt - noise);
    const q = past[t];
    q[0] = byte(best);
    q[1] = signed((pitch - scale) * trust * 2.5);
    q[2] = signed((local - scale) * 3);
    q[3] = byte(loud);
    q[4] = signed((log - peak) / 4);
    q[5] = byte(tilt);
    q[6] = byte(flips / 95);
    q[7] = signed((log - smooth) / 2.5);
    for (let j = 0; j < lags.length; j++) out.set(past[(t + 63 - lags[j]) % 63], 8 * j);
    out[48] = signed(scale - 5);
    out[49] = signed(trust * (pitch - local) * 4);
    out[50] = byte(variation * 2.5);
    out[51] = byte(trust);
    out[52] = byte(sustain / 35);
    out[53] = byte(voiced);
    out[54] = byte(pause / 25);
    out[55] = byte(recent);
    out[56] = byte(noise);
    out[57] = signed(tilt - noise);
    out[58] = signed((smooth - energy) / 2);
    out[59] = signed((log - energy) / 3);
    out[60] = byte((peak - floor) / 8);
    out[61] = signed((log - last) / 2);
    out[62] = signed((smooth - peak) / 3);
    out[63] = signed((energy + 4) / 4);
    last = log;
    t = (t + 1) % 63;
    return out;
  };
}
