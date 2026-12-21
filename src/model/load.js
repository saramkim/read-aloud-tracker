import format from '../../model/format.json';
import dense from '../../native/dense.wasm';
import globalSearch from '../../native/global.wasm';
import tiled from '../../native/tiled.wasm';
import { decode } from './decode.js';
import { recurrent } from './recurrent.js';
import { convolution } from './convolution.js';
import { lexicon } from '../text/lexicon.js';
import { createClock } from '../timing/clock.js';
import { surface, viewport } from '../viewport/surface.js';
import { localizer } from '../viewport/localize.js';
import { createDecoder } from '../alignment/decoder.js';
import { createListener } from '../navigation/listen.js';
import { track } from '../core/track.js';
import { createSession } from '../core/session.js';

async function unpack(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected model bytes as a Uint8Array');
  if (!globalThis.crypto?.subtle)
    throw new Error('Model verification requires HTTPS, localhost or Node.js');
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('');
  if (hex !== format.sha256)
    throw new Error('Read Aloud Tracker model checksum mismatch. Check the package version and asset URL.');
  const sections = {};
  let offset = 0;
  for (const [key, length] of Object.entries(format.files)) {
    sections[key] = bytes.subarray(offset, offset + length);
    offset += length;
  }
  if (offset !== bytes.length) throw new Error('Unexpected model layout');
  return sections;
}

async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function projections(data, module) {
  let offset = 0;
  const result = {};
  for (const [name, { bytes, meta, spec }] of Object.entries(format.timing.models)) {
    const raw = decode(data.subarray(offset, offset + bytes), spec);
    offset += bytes;
    const floats = new Float32Array(raw.buffer, raw.byteOffset, spec.n);
    const build = name === 'filter' ? convolution : recurrent;
    result[name] = meta ? build(meta, floats, module) : floats;
  }
  if (offset !== data.length) throw new Error('Unexpected timing model layout');
  return result;
}

export async function loadModel(bytes) {
  // Keep no views into caller-owned memory during or after verification.
  const data = await unpack(bytes);
  const [kernel, simd, global, dict, spelling] = await Promise.all([
    WebAssembly.compile(tiled),
    WebAssembly.compile(dense),
    WebAssembly.compile(globalSearch),
    inflate(data.lexicon),
    inflate(data.spelling),
  ]);
  const parse = lexicon(dict, spelling);
  const { alignment, decoder, timing } = format;
  const part = (key) => ({
    bytes: decode(data[key], alignment[key].spec),
    meta: { ...alignment[key].meta, simd, packed: new Map() },
  });
  const weights = decode(data.acoustic, alignment.acoustic.spec);
  const edge = part('edge');
  edge.meta.shared = true;
  const scout = { ...part('scout'), module: global };
  const shared = {
    kernel,
    weights,
    simd,
    global,
    scout,
    options: { ...alignment.config.scout.neural, uniform: true },
  };
  const pointer = {
    weights: decode(data.pointer, alignment.pointer.spec),
    meta: { ...alignment.pointer.meta, simd, packed: new Map() },
    edge,
    scout,
  };
  const open = createDecoder({
    kernel,
    weights,
    alignment,
    pointer,
    choice: part('choice'),
    advisor: part('advisor'),
  });
  const listen = createListener(
    {
      decoder,
      decoderBytes: Uint8Array.from(data.decoder),
      stats: JSON.parse(new TextDecoder().decode(data.pauses)),
      phrasing: new Float32Array(Uint8Array.from(data.phrasing).buffer),
    },
    open,
  );
  const { acoustic, clock, words, filter, sequence, first, breath, stop } = projections(
    data.timing,
    simd,
  );
  const extra = new Uint8Array(acoustic.buffer, acoustic.byteOffset, acoustic.byteLength);
  const parts = {
    listen,
    locate: localizer(shared),
    sequence,
    first,
    breath,
    stop,
    clock: createClock(clock, words, simd, extra, shared),
    grid: viewport(surface(clock, words, shared, extra), filter),
  };
  return Object.freeze({
    createSession(text, { start = 0 } = {}) {
      const script = parse(text);
      return createSession(script.words, start, (anchor) =>
        track(parts, { source: text, script, anchor }, timing.options),
      );
    },
  });
}
