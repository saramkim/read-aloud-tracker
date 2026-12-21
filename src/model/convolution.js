import { kernel } from './linear.js';

const silu = (x) => x / (1 + Math.exp(-x));

// The only time taps are a layer's current input and its retained
// history. Positions to either side are in the already printed text.
export function convolution({ inputs, hidden, lags, jumps, outputs }, weights, module) {
  const layout = {};
  let offset = 0;
  function add(key, rows, columns) {
    layout[key + '.weight'] = [offset, [rows, columns]];
    offset += rows * columns;
    layout[key + '.bias'] = [offset, [rows]];
    offset += rows;
  }
  add('start', hidden, inputs);
  for (let i = 0; i < lags.length; i++) add('layer' + i, hidden, 4 * hidden);
  add('read', outputs, hidden);
  if (offset !== weights.length) throw Error('Unexpected surface model length');
  const { matrix } = kernel(module, weights, layout);
  const start = matrix('start'),
    score = matrix('read');
  const layers = lags.map((_, i) => matrix('layer' + i));
  return (width) => {
    const history = lags.map((n) => Array.from({ length: n }, () => new Float32Array(hidden * width)));
    const x = new Float32Array(inputs),
      z = new Float32Array(hidden * width);
    const values = new Float32Array(4 * hidden),
      out = new Float32Array(outputs * width);
    let tick = 0;
    return (packet, test = false) => {
      if (packet.length !== inputs * width) throw Error('Invalid viewport shape');
      for (let i = 0; i < width; i++) {
        for (let j = 0; j < inputs; j++)
          x[j] = test ? packet[i * inputs + j] : packet[i * inputs + j] / 120;
        const v = start(x);
        for (let j = 0; j < hidden; j++) z[i * hidden + j] = silu(v[j]);
      }
      for (let h = 0; h < layers.length; h++) {
        const previous = history[h][tick % lags[h]];
        const apply = layers[h];
        // Traverse in increasing order, keeping all lagged positions
        // intact until the entire layer has been projected.
        const backup = z.slice();
        for (let i = 0; i < width; i++) {
          const a = i * hidden,
            b = a - jumps[h] * hidden;
          for (let j = 0; j < hidden; j++) {
            values[j] = z[a + j];
            values[hidden + j] = previous[a + j];
            values[2 * hidden + j] = b < 0 ? 0 : previous[b + j];
            values[3 * hidden + j] = previous[a + hidden + j] ?? 0;
          }
          const v = apply(values);
          for (let j = 0; j < hidden; j++) z[a + j] += 0.62 * silu(v[j]);
        }
        previous.set(backup);
      }
      tick++;
      for (let i = 0; i < width; i++) out.set(score(z, i * hidden), i * outputs);
      return out;
    };
  };
}

export function decide(grid, filter, a, b, temperature = 1) {
  const n = b - a + 1;
  const p = new Float64Array(n),
    v = new Float64Array(n);
  return (pcm) => {
    const scores = filter(grid(pcm));
    let last = n / 56,
      absent = last;
    for (let i = 0; i < n; i++) {
      last += p[i] = Math.exp(Math.min(60, scores[2 * i] / temperature));
      absent += v[i] = Math.exp(Math.min(60, scores[2 * i + 1] / temperature));
    }
    let best = -1,
      index = 0;
    for (let i = 0; i < n; i++) {
      const score = v[i] / absent + (0.36 * p[i]) / last;
      if (best < score) {
        best = score;
        index = i;
      }
    }
    return {
      target: index + a,
      trust: ((p[index - 1] ?? 0) + p[index] + (p[index + 1] ?? 0)) / last,
      aligned: 1 - n / 56 / last,
      voice: 1 - n / 56 / absent,
      peak: v[index] / absent,
    };
  };
}
