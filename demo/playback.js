// Send only samples that have reached the playback clock to the tracker.
// Timing labels are used for a user-initiated seek, never for highlighting.
const recording = new URL('../sample/shasta.wav', import.meta.url);
const labels = new URL('../sample/intervals.json', import.meta.url);

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error('Sample unavailable');
  return response;
}

export function playRecording(text, start, { onUpdate, onTime, onEnd, onError, onStart }) {
  const context = new AudioContext();
  let worker, source, samples, buffer, times, frame;
  let abandoned = false,
    paused = false,
    offset = 0,
    origin = 0,
    revision = 0;
  let sent = 0,
    waiting = false,
    initialized = false;

  function close() {
    if (abandoned) return;
    abandoned = true;
    cancelAnimationFrame(frame);
    worker?.terminate();
    source?.stop();
    void context.close().catch(() => {});
  }
  function fail(error) {
    if (!abandoned) {
      close();
      onError(error);
    }
  }
  function clock() {
    const time = context.getOutputTimestamp?.().contextTime;
    const now = time > 0 && time <= context.currentTime ? time : context.currentTime;
    return Math.min(samples.length, offset + Math.floor(16000 * Math.max(0, now - origin)));
  }
  function tick() {
    if (abandoned || paused) return;
    const at = clock();
    onTime(at / 16000, buffer.duration, samples, at);
    if (!waiting && at - sent >= 320) {
      const until = at - ((at - sent) % 320);
      const chunk = samples.slice(sent, until);
      sent = until;
      waiting = true;
      worker.postMessage({ revision, chunk }, [chunk.buffer]);
    }
    if (!waiting && at >= samples.length) {
      close();
      onEnd();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function seek(word) {
    if (!initialized || abandoned) return;
    source?.stop();
    cancelAnimationFrame(frame);
    revision++;
    waiting = false;
    offset = sent = word === 0 ? 0 : Math.max(0, times[word][0] - 1280);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    worker.postMessage({ revision, start: word });
    origin = context.currentTime;
    source.start(origin, offset / 16000);
    tick();
  }

  async function prepare() {
    const [_, wav, parts] = await Promise.all([
      context.resume(),
      get(recording).then((r) => r.arrayBuffer()),
      get(labels).then((r) => r.json()),
    ]);
    if (abandoned) return;
    times = parts.flatMap((p) => p.times);
    // This fixture has a canonical 44-byte PCM WAV header.
    samples = new Int16Array(wav, 44);
    buffer = context.createBuffer(1, samples.length, 16000);
    const channel = buffer.getChannelData(0);
    for (let k = 0; k < samples.length; k++) channel[k] = samples[k] / 32768;
    worker = new Worker(new URL('./sample-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = () => fail(Error('Sample worker failed'));
    worker.onmessage = ({ data }) => {
      if (abandoned) return;
      if (data.error) return fail(Error(data.error));
      if (data.ready) {
        initialized = true;
        onStart();
        seek(start);
      } else if (data.revision === revision) {
        waiting = false;
        if (!paused) onUpdate(data.update);
      }
    };
    worker.postMessage({ text });
  }

  prepare().catch(fail);
  return {
    close,
    seek,
    pause() {
      if (paused || abandoned) return;
      paused = true;
      cancelAnimationFrame(frame);
      void context.suspend().catch(fail);
    },
    resume() {
      if (!paused || abandoned) return;
      paused = false;
      void context.resume().then(tick, fail);
    },
  };
}
