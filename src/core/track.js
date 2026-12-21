import { parallel } from '../viewport/parallel.js';
import { observer } from '../timing/observations.js';
import { timing } from '../timing/timing.js';
import { bridge } from '../timing/bridge.js';
import { phases } from '../timing/phases.js';
import { interruptions } from '../timing/breath.js';
import { junction, jointInputs } from '../timing/junction.js';

const inside = (w, [a, b]) => w != null && w >= a && w <= b;

// The page remains under the navigation decoder's control. A
// display proposal can help a reader reacquire a word while the two
// underlying decoders are still resolving a page change. A proposal can
// neither replace a decoder nor scroll the transcript.
function highlight(options) {
  const follow = bridge(options);
  let age = 0,
    settled = false;
  return (proposal, range, e, estimate) => {
    const { point } = follow(proposal);
    if (inside(e.display, range) && e.evidence) settled = true;
    if (++age > 64 || settled || !inside(point, range) || inside(estimate, range)) return estimate;
    return point;
  };
}

export function track(
  { listen, locate, sequence, grid, clock, first, breath, stop },
  { source, anchor = 0, script },
  options,
) {
  const master = clock(script);
  const { words } = script;
  if (!Number.isInteger(anchor) || anchor < 0 || anchor >= words.length)
    throw RangeError('Invalid anchor');
  let recent = anchor,
    search,
    book,
    x,
    manual = false;
  const activity = interruptions(breath);
  const joint = new Int8Array(jointInputs);
  let profile;
  const open = (at) =>
    listen(source, script, at, (value) => {
      x = value;
    });
  function observe(shifted = false) {
    const sense = observer(source, anchor, words);
    const match = shifted ? master.offset() : master;
    const estimate = sequence();
    let verify = first(),
      age = 0;
    function step(e, pcm) {
      if (!x) throw Error('Missing acoustic observations');
      const { center, data } = sense(e, x, pcm);
      data.push(...match(pcm, center, verify ? anchor : null));
      junction(match.forms, match.frame, center, profile, joint);
      for (const v of joint) data.push(v / 126);
      let ready = true;
      if (verify) {
        const score = verify(match.alternate)[0];
        const cut = e.display == null ? options.onset.solo : options.onset.paired;
        if (e.display != null) age++;
        if (manual || age >= 5 || e.evidence || score >= cut) verify = null;
        else ready = false;
      }
      return {
        center,
        p: estimate(data),
        display: e.display,
        outside: x.outside,
        gap: x.gap,
        ready,
        breath: profile,
      };
    }
    return step;
  }
  const cycles = phases(open, () => observe(true), anchor, words.length, options, stop);
  const navigation = parallel(cycles.open, () => locate(script), source, anchor);
  const read = observe(),
    choose = timing(anchor, words.length, options);
  function hint(range) {
    if (
      range != null &&
      (!Number.isInteger(range[0]) ||
        !Number.isInteger(range[1]) ||
        range[0] < 0 ||
        range[1] >= words.length ||
        range[0] > range[1])
    )
      throw RangeError('Invalid word range');
    cycles.hint();
    navigation.hint(range);
    manual = true;
    search = null;
    if (!range) return;
    const [a, b] = range;
    if (recent >= a - 3 && recent <= b + 3) return;
    // A hint for the whole book is not a narrow viewport proposal.
    // Bound optional search memory independently of document length.
    if (b - a >= 192) return;
    book ??= grid(script);
    search = { active: 64, range: [a, b], path: book(range), show: highlight(options) };
  }
  function complete(pcm) {
    x = null;
    const e = navigation.push(pcm);
    const record = read(e, pcm);
    let w = choose(record);
    if (!record.ready) w = null;
    if (e.display != null) recent = e.display;
    if (search && e.evidence && inside(e.display, search.range)) search = null;
    if (search) {
      const z = search;
      const proposal = z.path(pcm);
      w = z.show(proposal, z.range, e, w);
      if (--z.active === 0) search = null;
    }
    // Only display is eligible for the underlying evidence bit. The app
    // never treats estimate as proof that a word was read.
    return { ...e, rapid: cycles.estimate(record, w) };
  }
  function capture(pcm) {
    profile = activity(pcm);
  }
  const push = (pcm) => cycles.half(pcm, complete, capture);
  return { push, hint, words };
}
