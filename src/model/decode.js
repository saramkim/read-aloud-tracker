// Symmetric block quantization. Every block uses its own scale. Padding in
// the last block is never interpreted as model parameters.
function layout(bits, width) {
  if (
    ![4, 5, 6, 7, 8].includes(bits) ||
    !Number.isInteger(width) ||
    (width * bits) % 8 ||
    width < 2 ||
    width > 256
  )
    throw Error('Invalid codec');
}

export function decode(bytes, { bits, width, n, compact = false }) {
  if (!Number.isSafeInteger(n) || n <= 0 || n > 4e6) throw Error('Invalid parameter count');
  if (bits === 32) {
    if (bytes.byteLength !== 4 * n) throw Error('Invalid model bytes');
    return Uint8Array.from(bytes);
  }
  layout(bits, width);
  if (typeof compact !== 'boolean') throw Error('Invalid scale type');
  const header = compact ? 2 : 4,
    zero = 1 << (bits - 1),
    mask = 2 * zero - 1;
  const stride = header + (width * bits) / 8;
  if (bytes.length !== Math.ceil(n / width) * stride) throw Error('Incomplete weights');
  const raw = new Float32Array(n);
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const temp = new DataView(new ArrayBuffer(4));
  for (let i = 0, p = 0; i < n; i += width, p += stride) {
    if (compact) temp.setUint32(0, data.getUint16(p, true) << 16);
    const scale = compact ? temp.getFloat32(0) : data.getFloat32(p, true);
    if (!Number.isFinite(scale) || scale < 0) throw Error('Invalid scale');
    const size = Math.min(width, n - i);
    for (let j = 0; j < size; j++) {
      const index = p + header + ((j * bits) >> 3),
        shift = (j * bits) & 7;
      const pair = shift + bits > 8 ? bytes[index] + 256 * bytes[index + 1] : bytes[index];
      const q = ((pair >>> shift) & mask) - zero;
      raw[i + j] = q * scale;
    }
  }
  return new Uint8Array(raw.buffer);
}
