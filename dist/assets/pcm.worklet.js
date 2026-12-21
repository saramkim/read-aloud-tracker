// Causal polyphase resampling with an integer sample clock.
const rate = 16000,
  size = 320,
  taps = 64,
  phases = 128;
const pcm16 = (value) => Math.max(-32768, Math.min(32767, Math.round(value * 32768)));

function bank() {
  const cutoff = 0.46 * Math.min(1, rate / sampleRate);
  return Array.from({ length: phases + 1 }, (_, phase) => {
    let sum = 0;
    const h = new Float64Array(taps);
    for (let i = 0; i < taps; i++) {
      const x = i - (taps - 1) / 2 - phase / phases;
      const sinc = x === 0 ? 2 * cutoff : Math.sin(2 * Math.PI * cutoff * x) / (Math.PI * x);
      const window = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (taps - 1));
      sum += h[i] = sinc * window;
    }
    return h.map((v) => v / sum);
  });
}
class Tap extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Int16Array(size);
    this.count = this.phase = this.head = 0;
    if (sampleRate !== rate) {
      this.filter = bank();
      this.previous = new Float32Array(taps);
    }
  }
  add(value) {
    this.samples[this.count++] = pcm16(value);
    if (this.count === size) {
      const pcm = this.samples;
      this.port.postMessage(pcm, [pcm.buffer]);
      this.samples = new Int16Array(size);
      this.count = 0;
    }
  }
  process(inputs) {
    const mono = inputs[0]?.[0];
    if (!mono) return true;
    for (let i = 0; i < mono.length; i++) {
      if (!this.filter) {
        this.add(mono[i]);
        continue;
      }
      this.head = (this.head - 1) & (taps - 1);
      this.previous[this.head] = mono[i];
      this.phase += rate;
      while (this.phase >= sampleRate) {
        this.phase -= sampleRate;
        const h = this.filter[Math.round((phases * this.phase) / rate)];
        let y = 0;
        for (let j = 0; j < taps; j++) y += h[j] * this.previous[(this.head + j) & (taps - 1)];
        this.add(y);
      }
    }
    return true;
  }
}
registerProcessor('read-aloud-tracker-pcm', Tap);
