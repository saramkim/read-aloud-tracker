// 16 kHz mono. Windows end at the last supplied sample. The initial history is zero.
const N = 512,
  bands = 48;
const taper = Float64Array.from(
  { length: 400 },
  (_, i) => (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 399)) ** 0.85,
);
const permutation = Uint16Array.from({ length: N }, (_, i) => {
  let n = 0;
  for (let j = 0; j < 9; j++) {
    n = 2 * n + (i & 1);
    i >>= 1;
  }
  return n;
});
const cosine = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N));
const sine = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin((2 * Math.PI * i) / N));

function createBank() {
  const a = Math.log1p(45 / 700),
    b = Math.log1p(7800 / 700);
  const bounds = Array.from(
    { length: bands + 2 },
    (_, i) => 700 * Math.expm1(a + ((b - a) * i) / (bands + 1)),
  );
  return Array.from({ length: bands }, (_, i) => {
    const [lo, mid, hi] = bounds.slice(i, i + 3);
    const first = Math.ceil((lo * N) / 16000);
    const weights = Float64Array.from({ length: Math.ceil((hi * N) / 16000) - first }, (_, j) => {
      const hz = ((j + first) * 16000) / N;
      return Math.max(0, Math.min((hz - lo) / (mid - lo), (hi - hz) / (hi - mid)));
    });
    const norm = weights.reduce((s, v) => s + v, 0);
    return { first, weights: weights.map((v) => v / norm) };
  });
}
const filters = createBank();

export class Spectrum {
  re = new Float64Array(N);
  im = new Float64Array(N);
  frame = new Float64Array(400);
  data = new Uint8Array(bands);
  prior = 0;

  // Exactly 160 samples. No reference to the caller's remaining buffer.
  step(samples) {
    const { frame, re, im, data } = this;
    frame.copyWithin(0, 160);
    let power = 0;
    for (let i = 0; i < 160; i++) {
      const v = samples[i] / 32768;
      power += v * v;
      frame[240 + i] = v - 0.97 * this.prior;
      this.prior = v;
    }
    this.rms = Math.sqrt(power / 160);
    im.fill(0);
    re.fill(0);
    for (let i = 0; i < 400; i++) re[permutation[i]] = frame[i] * taper[i];
    for (let size = 2; size <= N; size *= 2) {
      const half = size / 2,
        step = N / size;
      for (let base = 0; base < N; base += size) {
        for (let i = base, k = 0; i < base + half; i++, k += step) {
          const j = i + half;
          const real = cosine[k] * re[j] - sine[k] * im[j];
          const imaginary = cosine[k] * im[j] + sine[k] * re[j];
          re[j] = re[i] - real;
          im[j] = im[i] - imaginary;
          re[i] += real;
          im[i] += imaginary;
        }
      }
    }
    for (let i = 0; i <= N / 2; i++) re[i] = re[i] * re[i] + im[i] * im[i];
    for (let i = 0; i < bands; i++) {
      const { first, weights } = filters[i];
      let e = 0;
      for (let j = 0; j < weights.length; j++) e += weights[j] * re[first + j];
      data[i] = Math.min(255, Math.max(0, Math.round(176 + 8 * Math.log(Math.max(1e-11, e)))));
    }
    return data;
  }
}

export function softmax(values) {
  let peak = -Infinity,
    total = 0;
  for (let i = 0; i < values.length; i++) peak = Math.max(peak, values[i]);
  for (let i = 0; i < values.length; i++) total += values[i] = Math.exp(values[i] - peak);
  for (let i = 0; i < values.length; i++) values[i] /= total;
}

export const phones =
  'SIL AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(
    ' ',
  );

// Work through one temporal tap at a time. Biases remain in their original
// order. The transfer changes neither stored parameters nor float precision.
function tile(dest, source, block) {
  let first = 0;
  function matrix(rows, cols, taps) {
    for (let t = 0; t < taps; t++) {
      let out = first;
      for (let i = 0; i < rows; i += block) {
        let offset = first + i;
        for (let j = 0; j < cols; j++, offset += rows) {
          for (let k = 0; k < block; k++) dest[out++] = source[offset + k];
        }
      }
      first += rows * cols;
    }
    dest.set(source.subarray(first, first + rows), first);
    first += rows;
  }
  for (let layer = 0; layer < 8; layer++) matrix(192, layer === 0 ? 96 : 192, layer < 2 ? 3 : 2);
  matrix(384, 192, 1);
  if (first !== dest.length) throw Error('Unexpected blocked model');
}

// All buffers are instance-local. The returned arrays are reused on the next hop.
export function acoustic(kernel, weights) {
  const net = new WebAssembly.Instance(kernel).exports;
  const expected = net.bytes();
  if (weights.byteLength !== expected) throw RangeError('Incompatible acoustic weights');
  const target = new Uint8Array(net.memory.buffer, net.parameters(), expected);
  const block = net.block();
  if (net.channels() !== 384 || 192 % block) throw Error('Unexpected tile');
  const aligned = weights.byteOffset % 4 ? Uint8Array.from(weights) : weights;
  tile(
    new Float32Array(target.buffer, target.byteOffset, expected / 4),
    new Float32Array(aligned.buffer, aligned.byteOffset, expected / 4),
    block,
  );

  const x = new Float32Array(net.memory.buffer, net.input(), 96);
  const logits = new Float32Array(net.memory.buffer, net.output(), net.channels());
  const groups = [
    logits.subarray(0, 79),
    logits.subarray(79, 119),
    logits.subarray(119, 159),
    logits.subarray(159, 199),
    logits.subarray(199, 208),
  ];
  groups.push(
    logits.subarray(208, 287),
    logits.subarray(287, 327),
    logits.subarray(327, 367),
    logits.subarray(367, 376),
    logits.subarray(376, 384),
  );
  const mean = new Float32Array(bands);
  let dsp = new Spectrum();
  const result = {
    state: groups[0],
    late: groups[1],
    now: groups[2],
    forecast: groups[3],
    progress: groups[4],
  };
  Object.assign(result, {
    spectral: x,
    past: groups[5],
    before: groups[6],
    after: groups[7],
    elapsed: groups[8],
    remaining: groups[9],
  });
  function infer(data, rms) {
    for (let j = 0; j < bands; j++) {
      const v = (data[j] - 112) / 32;
      mean[j] += 0.015 * (v - mean[j]);
      x[j] = v;
      x[j + bands] = v - mean[j];
    }
    net.predict();
    for (const group of groups) softmax(group);
    result.rms = rms;
    return result;
  }
  return {
    reset() {
      net.reset();
      mean.fill(0);
      dsp = new Spectrum();
    },
    step(samples) {
      const data = dsp.step(samples);
      return infer(data, dsp.rms);
    },
  };
}
