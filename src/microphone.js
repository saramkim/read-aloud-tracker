import { assetURLs } from './assets.js';
import { trackingWords, checkIndex, checkViewport } from './text/tokenize.js';

export function isMicrophoneSupported() {
  return !!(
    globalThis.isSecureContext &&
    globalThis.crypto?.subtle &&
    globalThis.navigator?.mediaDevices?.getUserMedia &&
    typeof AudioContext === 'function' &&
    typeof AudioWorkletNode === 'function' &&
    typeof Worker === 'function' &&
    typeof WebAssembly === 'object' &&
    typeof DecompressionStream === 'function'
  );
}

const abort = () => new DOMException('Microphone start cancelled', 'AbortError');
const stopTracks = (stream) => stream?.getTracks().forEach((track) => track.stop());

export function createMicrophone(text, { onUpdate, onError = console.error, onLevel, assets } = {}) {
  if (
    typeof onUpdate !== 'function' ||
    typeof onError !== 'function' ||
    (onLevel !== undefined && typeof onLevel !== 'function')
  )
    throw new TypeError('Provide onUpdate and functions for any optional callbacks');
  const words = trackingWords(text);
  const urls = assetURLs(assets);
  let active;

  // Give each start its own resources. A permission response can arrive after
  // stop(), a restart or a component unmount. It must never revive that run.
  function close(run) {
    if (active !== run) return;
    active = undefined;
    clearTimeout(run.timeout);
    globalThis.removeEventListener('pagehide', stop);
    run.worker?.terminate();
    run.source?.disconnect();
    if (run.node) run.node.port.onmessage = null;
    run.node?.port.close();
    run.node?.disconnect();
    stopTracks(run.stream);
    if (run.context) {
      run.context.onstatechange = null;
      if (run.context.state !== 'closed') void run.context.close().catch(() => {});
    }
  }

  function stop() {
    if (!active) return;
    const run = active;
    close(run);
    run.reject(abort());
  }

  async function start(at = 0) {
    checkIndex(at, words.length);
    if (!isMicrophoneSupported())
      throw new Error(
        'Microphone tracking requires a secure context, Web Audio, workers and WebAssembly',
      );
    stop();
    const run = { ready: false, revision: 0, queued: 0 };
    active = run;
    const cancelled = new Promise((_, reject) => {
      run.reject = reject;
    });
    function fail(error) {
      if (active !== run) return;
      close(run);
      if (run.ready) onError(error);
      else run.reject(error);
    }
    function watchdog() {
      clearTimeout(run.timeout);
      run.timeout = setTimeout(
        () => fail(new Error('Microphone or worker stopped responding')),
        run.ready ? 5000 : 30000,
      );
    }
    globalThis.addEventListener('pagehide', stop);
    async function connect() {
      // Resume in the click handler. Safari can lose the user gesture if
      // opening the audio graph is deferred until after permission.
      const context = (run.context = new AudioContext());
      const media = navigator.mediaDevices
        .getUserMedia({ audio: { channelCount: 1 } })
        .then((stream) => {
          if (active !== run) {
            stopTracks(stream);
            throw abort();
          }
          run.stream = stream;
          const track = stream.getAudioTracks()[0];
          if (!track || track.readyState === 'ended') throw new Error('No active microphone');
          track.addEventListener('ended', () => fail(new Error('Microphone disconnected')), {
            once: true,
          });
          watchdog();
        });
      const resumed = context.resume().then(() => {
        if (active !== run) throw abort();
        if (context.state !== 'running') throw new Error('Audio capture is suspended');
        // The device may be active while a worker or model is still loading.
        // Do not wait for network completion or the watchdog to release it.
        context.onstatechange = () => {
          if (context.state !== 'running') fail(new Error('Audio capture interrupted'));
        };
      });
      await Promise.all([media, resumed]);
      if (active !== run) throw abort();
      const loaded = new Promise((resolve) => {
        const worker = (run.worker = new Worker(urls.worker, {
          type: 'module',
          name: 'Read Aloud Tracker',
        }));
        worker.onerror = worker.onmessageerror = () =>
          fail(
            new Error(
              'Could not run the Read Aloud Tracker worker. Check the asset path and Content Security Policy.',
            ),
          );
        worker.onmessage = ({ data }) => {
          if (active !== run) return;
          if (data.type === 'ready' && data.words === words.length) {
            resolve();
            return;
          }
          if (data.type === 'error') {
            fail(new Error(data.message));
            return;
          }
          if (data.type !== 'update' || !run.ready) {
            fail(new Error('Incompatible Read Aloud Tracker worker'));
            return;
          }
          if (data.revision !== run.revision) return;
          run.queued--;
          try {
            onUpdate(data.update);
          } catch (error) {
            fail(error);
          }
        };
        worker.postMessage({ type: 'open', text, start: at, model: urls.model.href });
      });
      await Promise.all([loaded, context.audioWorklet.addModule(urls.worklet)]);
      if (active !== run) throw abort();
      if (context.state !== 'running') throw new Error('Audio capture interrupted');
      const node = (run.node = new AudioWorkletNode(context, 'read-aloud-tracker-pcm', {
        channelCount: 1,
        channelCountMode: 'explicit',
        numberOfOutputs: 0,
      }));
      node.onprocessorerror = () => fail(new Error('Audio processing failed'));
      node.port.onmessage = ({ data: samples }) => {
        if (active !== run) return;
        if (!(samples instanceof Int16Array) || samples.length !== 320)
          return fail(new Error('Unexpected microphone frame'));
        if (++run.queued > 100) return fail(new Error('Tracker fell more than two seconds behind'));
        watchdog();
        try {
          if (onLevel) {
            let power = 0;
            for (const v of samples) power += v * v;
            onLevel(Math.sqrt(power / samples.length) / 32768);
          }
          if (active === run) run.worker.postMessage({ type: 'pcm', samples }, [samples.buffer]);
        } catch (error) {
          fail(error);
        }
      };
      run.source = context.createMediaStreamSource(run.stream);
      run.source.connect(node);
      run.ready = true;
      watchdog();
    }
    try {
      await Promise.race([cancelled, connect()]);
    } catch (error) {
      close(run);
      throw error;
    }
  }

  function current() {
    if (!active?.ready) throw new Error('Start the microphone first');
    return active;
  }
  function seek(index) {
    checkIndex(index, words.length);
    const run = current();
    run.queued = 0;
    run.worker.postMessage({ type: 'seek', index, revision: ++run.revision });
  }
  function setViewport(first, last) {
    checkViewport(first, last, words.length);
    current().worker.postMessage({ type: 'viewport', first, last });
  }
  return Object.freeze({
    words,
    start,
    stop,
    seek,
    setViewport,
    get listening() {
      return !!active?.ready;
    },
  });
}
