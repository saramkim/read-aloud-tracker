// One private instance per model and session. Only the read-only packed
// parameter blocks may be reused. No intermediate activation is cached.
export function kernel(module, f, tensors, packed) {
  const instance = new WebAssembly.Instance(module).exports;
  const { memory } = instance;
  const tile = instance.tile();
  const units = 8;
  const ceil = (n) => Math.ceil(n / units) * units;
  let position = instance.heap();
  // One padded weight/bias block and one destination per matrix.
  // The factored text projection is split into three equal-width heads.
  let floats = 512;
  for (const [name, [, shape]] of Object.entries(tensors)) {
    if (shape.length !== 2) continue;
    const [rows, cols] = shape;
    const heads = name === 'text.weight' && rows === 350 ? 3 : 1;
    floats += ceil(rows) * (cols + 2 * heads);
  }
  const need = position + 4 * floats;
  const grow = Math.ceil((need - memory.buffer.byteLength) / 65536);
  if (grow > 0) memory.grow(grow);
  function take(n) {
    const out = new Float32Array(memory.buffer, position, n);
    position += 4 * ceil(n);
    return out;
  }
  const x = take(512);
  function pack(key, rows, cols, weight, bias) {
    if (cols > x.length) throw Error('Unexpected projection width');
    const size = ceil(rows);
    const data = take(size * (cols + 1));
    const dest = take(size);
    const y = dest.subarray(0, rows);
    const prior = packed?.get(key);
    if (prior) data.set(prior);
    else {
      let p = 0;
      for (let j = 0; j < rows; j += tile) {
        const width = Math.min(tile, size - j);
        for (let r = 0; r < width; r++) data[p++] = j + r < rows && bias ? bias(j + r) : 0;
        for (let i = 0; i < cols; i++) {
          for (let r = 0; r < width; r++) data[p++] = j + r < rows ? weight(j + r, i) : 0;
        }
      }
      packed?.set(key, data.slice());
    }
    return (values, start = 0) => {
      if (values.length === cols && !start) x.set(values);
      else for (let i = 0; i < cols; i++) x[i] = values[start + i];
      instance.apply(size, cols, x.byteOffset, data.byteOffset, dest.byteOffset);
      return y;
    };
  }
  function matrix(name, bias = name + '.bias', key = name + '.weight') {
    const [offset, [rows, cols]] = tensors[key];
    const b = tensors[bias][0];
    return pack(
      key,
      rows,
      cols,
      (i, j) => f[offset + i * cols + j],
      (i) => f[b + i],
    );
  }
  function project(k) {
    const off = tensors['text.weight'][0];
    const networks = [0, 1, 2].map((h) => pack(h, 350, k, (i, j) => f[off + (3 * i + h) * k + j]));
    return (q, level, scale, target) => {
      for (let i = 0; i < 3; i++) {
        const y = networks[i](q, i * k);
        for (let j = 0; j < 350; j++) target[4 * j + i] = y[j] * scale + (j < 50 ? level[i] : 0);
      }
    };
  }
  return { matrix, project, emb: tensors['text.weight'] ? f.subarray(tensors['text.weight'][0]) : null };
}
