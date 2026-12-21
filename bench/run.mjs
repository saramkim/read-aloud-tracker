import { cpus } from 'node:os';
import { statSync } from 'node:fs';
import { loadTracker } from 'read-aloud-tracker';
import { cases, text } from './cases.mjs';
import { score } from './score.mjs';

const now = () => performance.now();
const round = (n) => Math.round(n * 100) / 100;
const mib = (bytes) => round(bytes / 2 ** 20);
global.gc?.();
const before = process.memoryUsage().rss;
const start = now();
const tracker = await loadTracker();
const loadMs = now() - start;
const durations = [];
const measurements = [];
let samples = 0,
  cpu = 0;
const useCTC = process.argv.includes('--ctc');
const all = cases(useCTC);
for (const trial of all) {
  const t = now();
  const session = tracker.createSession(text);
  const openMs = now() - t;
  const events = [];
  const baseline = process.cpuUsage();
  for (let i = 0; i + 320 <= trial.pcm.length; i += 320) {
    const frame = trial.pcm.subarray(i, i + 320);
    const clock = now();
    const [update] = session.push(frame);
    durations.push(now() - clock);
    events.push(update);
    samples += 320;
  }
  const elapsed = process.cpuUsage(baseline);
  cpu += (elapsed.user + elapsed.system) / 1000;
  const r = score(trial, events);
  const pct = (count) => round((100 * count) / r.speech);
  measurements.push({
    case: trial.name,
    words: trial.words.length,
    exactPct: pct(r.exact),
    earlyPairs: r.early + '/' + r.pairs,
    late2Pct: pct(r.late),
    wrong4Pct: pct(r.far),
    jumps: r.jumps,
    blankPct: pct(r.blank),
    misses: r.misses,
    firstMs: round(r.delay / 16 / trial.words.length),
    recoveryMs: r.recoveries.map((v) => v ?? 'miss').join(', ') || '—',
    openMs: round(openMs),
  });
}
durations.sort((a, b) => a - b);
const resources = {
  reference: useCTC ? 'CTC' : 'TextGrid',
  node: process.version,
  os: process.platform,
  cpu: cpus()[0].model,
  modelBytes: statSync(new URL('../model/english.bin', import.meta.url)).size,
  loadMs: round(loadMs),
  audioSeconds: samples / 16000,
  cpuMsPerSecond: round(cpu / (samples / 16000)),
  frameMsP95: round(durations[Math.floor(0.95 * (durations.length - 1))]),
  frameMsMax: round(durations.at(-1)),
  baselineRSSMiB: mib(before),
  peakRSSMiB: mib(process.resourceUsage().maxRSS * 1024),
};
if (process.argv.includes('--json')) console.log(JSON.stringify({ resources, measurements }));
else {
  console.table(measurements);
  console.log(resources);
  console.log('One reader with automatic timings. See docs/model.md for definitions and limits.');
}
