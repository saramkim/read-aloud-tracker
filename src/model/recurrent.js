import { kernel } from './linear.js';

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

function align(inputs) {
  const ring = [],
    out = new Float32Array(inputs);
  return (x) => {
    if (x.length !== inputs - 63) throw RangeError('Unexpected timeline features');
    out.set(x);
    const delta = Math.round(x[12] * 5);
    if (Math.abs(delta) >= 5) ring.length = 0;
    for (const frame of ring) frame.shift += delta;
    let i = x.length;
    for (const lag of [1, 3, 6]) {
      const frame = ring[lag - 1];
      for (const h of [0, 2, 5]) {
        for (let k = 0; k < 7; k++) {
          const index = frame ? k - frame.shift : -1;
          out[i++] = index >= 0 && index < 7 ? frame.row[h * 9 + index] : -1;
        }
      }
    }
    ring.unshift({ shift: 0, row: out.slice(91, 145) });
    if (ring.length > 6) ring.pop();
    return out;
  };
}

function normalize(v, i) {
  let peak = -Infinity,
    total = 0;
  for (let j = i; j < i + 10; j++) peak = Math.max(peak, v[j]);
  for (let j = i; j < i + 10; j++) total += v[j] = Math.exp(v[j] - peak);
  for (let j = i; j < i + 10; j++) v[j] /= total;
}

export function recurrent(spec, weights, module) {
  const { inputs, hidden: n, depth, outputs = 44 } = spec;

  const layout = {};
  let pos = 0;
  function add(name, rows, cols) {
    layout[name + '.weight'] = [pos, [rows, cols]];
    pos += rows * cols;
    layout[name + '.bias'] = [pos, [rows]];
    pos += rows;
  }
  for (let i = 0; i < depth; i++) add('cell' + i, n * 4, (i === 0 ? inputs : n) + n);
  add('read', outputs, n);
  if (pos !== weights.length) throw Error('Incompatible recurrent model');
  // A projection is synchronous and holds no recurrence. Share its
  // read-only weights within the worker, then immediately copy its
  // scratch result into session-local state before returning.
  const { matrix } = kernel(module, weights, layout);
  const cells = Array.from({ length: depth }, (_, i) => matrix('cell' + i));
  const out = matrix('read');
  return () => {
    function layer(index) {
      const cols = index === 0 ? inputs : n;
      const x = new Float32Array(cols + n),
        c = new Float32Array(n),
        h = x.subarray(cols);
      const project = cells[index];
      return (frame) => {
        x.set(frame);
        const v = project(x);
        for (let i = 0; i < n; i++) {
          c[i] = sigmoid(v[i + n]) * c[i] + sigmoid(v[i]) * Math.tanh(v[i + 2 * n]);
          h[i] = sigmoid(v[i + 3 * n]) * Math.tanh(c[i]);
        }
        return h;
      };
    }
    const layers = Array.from({ length: depth }, (_, i) => layer(i));
    const z = new Float32Array(outputs);
    const timeline = spec.layout === 'timeline';
    const history = timeline || spec.layout === 'decision' ? align(inputs) : null;
    return (frame, raw = false) => {
      if (history && frame.length !== inputs) frame = history(frame);
      if (frame.length !== inputs) throw RangeError('Unexpected observation');
      for (const apply of layers) frame = apply(frame);
      z.set(out(frame));
      if (raw) return z;
      for (let j = 0; j < (timeline ? 44 : z.length); j++) z[j] = sigmoid(z[j]);
      if (timeline) for (let j = 44; j < z.length; j += 10) normalize(z, j);
      return z;
    };
  };
}
