import { checkIndex, checkViewport } from '../text/tokenize.js';

// Keep input buffering outside the inference graph. This makes a stream of
// arbitrary chunks equivalent to the same samples delivered in 20 ms packets.
export function createSession(words, start, open) {
  const block = new Int16Array(320);
  let reader, used, index, position, state, pending, half;

  function seek(at) {
    checkIndex(at, words.length);
    reader = open(at);
    used = 0;
    half = false;
    pending = undefined;
    index = position = null;
    state = 'uncertain';
  }
  seek(start);

  function setViewport(first, last) {
    const range = checkViewport(first, last, words.length);
    if (half || used) pending = range;
    else reader.hint(range);
  }

  function step(samples) {
    const event = reader.push(samples);
    half = !!event.interim;
    if (!event.hold) index = half ? event.estimate : event.rapid;
    if (!half) {
      position = event.display;
      state = event.state;
      if (pending !== undefined) {
        reader.hint(pending);
        pending = undefined;
      }
    }
    return {
      timeMs: event.capture,
      index,
      position,
      state,
      interim: half,
      evidenceTimeMs: half || event.supportAge == null ? null : event.capture - event.supportAge,
      held: !!event.hold,
    };
  }

  function push(pcm) {
    if (!(pcm instanceof Int16Array)) throw new TypeError('Expected 16 kHz mono PCM as an Int16Array');
    const events = [];
    let offset = 0;
    while (offset < pcm.length) {
      if (!used && offset + block.length <= pcm.length) {
        events.push(step(pcm.subarray(offset, offset + block.length)));
        offset += block.length;
      } else {
        const count = Math.min(block.length - used, pcm.length - offset);
        block.set(pcm.subarray(offset, offset + count), used);
        used += count;
        offset += count;
        if (used === block.length) {
          events.push(step(block));
          used = 0;
        }
      }
    }
    return events;
  }
  return Object.freeze({ words, push, seek, setViewport });
}
