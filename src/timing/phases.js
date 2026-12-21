import { stagger } from './stagger.js';
import { pauseModel } from './pause.js';

// Deliver the first 20 ms now. The normal, slower controller still sees
// exactly the original consecutive 40 ms packets. Its decoder consumes
// each sample once. Its lookups, page movement and evidence are never
// triggered by an intermediate forecast.
export function phases(open, observe, anchor, count, options, stop) {
  let current,
    armed = false,
    elapsed = 0,
    paused = 0;
  const block = new Int16Array(640);
  const shifted = new Int16Array(640);
  let interim,
    project,
    repair,
    last = anchor;
  function wrap(at) {
    const path = open(at);
    let staged = false;
    const next = {
      words: path.words,
      seek(i) {
        staged = false;
        path.seek(i);
      },
      first(pcm) {
        staged = true;
        return path.stepPcm(pcm);
      },
      stepPcm(pcm) {
        current = next;
        const events = path.stepPcm(staged ? pcm.subarray(320) : pcm);
        staged = false;
        return events;
      },
    };
    current = next;
    return next;
  }
  function hint() {
    if (armed) throw Error('Send a viewport hint at a 40 ms boundary');
    // After a gesture the older decoder may still be live. Wait through
    // both search and arbitration before reading intermediate positions.
    paused = 150;
    interim = null;
    project = null;
    repair = null;
  }
  function half(pcm, complete, capture) {
    if (!(pcm instanceof Int16Array) || pcm.length !== 320) throw RangeError('Expected 20 ms of PCM16');

    capture(pcm);
    elapsed += 20;
    if (!armed) {
      armed = true;
      block.set(pcm);
      if (paused) return { capture: elapsed, interim: true, hold: true };
      project ??= stagger(last, count, { ...options, ...options.stagger });
      repair ??= pauseModel(stop, options.interruption);
      interim ??= observe();
      shifted.set(pcm, 320);
      const e = current.first(pcm);
      const record = interim(e, shifted);
      return { capture: elapsed, interim: true, estimate: paint(record) };
    }
    block.set(pcm, 320);
    shifted.set(pcm);
    const e = complete(block);
    armed = false;
    if (paused) paused--;
    return e;
  }
  let started = false;
  function paint(record) {
    const w = project(record);

    const revised = repair(record, w);
    if (record.ready) started = true;
    // Correcting a projected word never changes the next position prior.
    return started ? revised : null;
  }
  function estimate(record, standard) {
    last = standard ?? record.display ?? last;
    return !project || paused ? standard : paint(record);
  }
  return { open: wrap, hint, half, estimate };
}
