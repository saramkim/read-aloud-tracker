import { searchView } from './search.js';
const inside = (w, r) => r != null && w != null && r[0] <= w && w <= r[1];

// A displaced copy of the previous context makes a gesture ambiguous.
// Require a distinct occurrence, not overlap from a small scroll.
function duplicates(text, from, [left, right]) {
  for (let i = Math.max(0, from - 14); i <= from + 18 && i + 5 < text.length; i++) {
    for (let j = left; j + 5 <= right; j++) {
      if (Math.abs(i - j) < 6 || text[i] !== text[j]) continue;
      let n = 1;
      while (n < 6 && text[i + n] === text[j + n]) n++;
      if (n === 6) return true;
    }
  }
  return false;
}

// Reuse the exact proposal and bridge logic. Intercept the destructive
// seek so both independent decoders continue to receive the same packets.
export function parallel(open, make, source, anchor) {
  let main = open(anchor),
    spare,
    branch,
    recent = anchor,
    clock = 0,
    view,
    from,
    local,
    raw;
  let trip,
    repeat = false;
  const text = main.words.map((w) => source.slice(w.start, w.end).toLowerCase().replaceAll('’', "'"));
  function accept() {
    branch.live = true;
  }
  const proxy = {
    words: main.words,
    stepPcm(pcm) {
      if (branch) {
        branch.old = branch.reader.stepPcm(pcm);
      }
      raw = main.stepPcm(pcm);
      return raw;
    },
    seek(at) {
      const alias = !repeat && duplicates(text, from, view);
      branch = {
        reader: main,
        old: raw,
        start: clock,
        live: false,
        view,
        from,
        at,
        alias,
        steps: 0,
        last: null,
        against: 0,
      };
      if (spare) {
        main = spare;
        spare = null;
        main.seek(at);
      } else main = open(at);
      if (!alias) accept();
    },
  };
  const controller = (at) => searchView(proxy, () => (local ??= make()), at);
  let control = controller(anchor);
  function end(restore) {
    if (restore) {
      spare = main;
      main = branch.reader;
      recent = branch.old.display ?? branch.from;
      control = controller(recent);
    } else spare = branch.reader;
    branch = null;
  }
  function hint(range) {
    if (
      range != null &&
      (!Number.isInteger(range[0]) ||
        !Number.isInteger(range[1]) ||
        range[0] < 0 ||
        range[1] >= text.length ||
        range[0] > range[1])
    )
      throw RangeError('Invalid word range');
    if (branch) {
      const returnHome =
        inside(branch.from, range) && !inside(branch.at, range) && !inside(recent, range);
      end(!branch.live || returnHome);
    }
    // When the old passage was off-screen, a bystander can move even
    // the incumbent. Compare returning to the last pre-gesture position.
    // A second, separate gesture to the same passage can be a repair
    // of the tracker's jump to its copy. Do not protect that jump.
    repeat = !!(
      trip &&
      range &&
      clock - trip.time >= 800 &&
      clock - trip.time <= 4000 &&
      inside((range[0] + range[1]) / 2, view) &&
      inside((view[0] + view[1]) / 2, range)
    );
    if (trip && clock - trip.time <= 3600 && inside(trip.at, range) && trip.activity >= 5) {
      main.seek(trip.at);
      recent = trip.at;
      control = controller(recent);
    }
    trip = null;
    view = range && [...range];
    from = recent;
    if (control.hint(view)) trip = { at: from, time: clock, activity: 0 };
  }
  function push(pcm) {
    let e = control.push(pcm);
    clock += 40;
    if (branch) {
      const b = branch;
      if (clock > b.start + 40) {
        if (!b.live && inside(raw.display, b.view) && raw.evidence) {
          if (raw.display !== b.last) {
            b.steps = b.last != null && raw.display === b.last + 1 ? b.steps + 1 : 1;
            b.last = raw.display;
          }
          if (b.old.evidence && !inside(b.old.display, b.view)) b.against++;
          if (b.steps >= 2 && !b.against) accept();
        }
      }
      if (!b.live) e = b.old;
      if (clock >= b.start + 3200) end(!b.live);
    }
    if (trip) {
      if (e.state !== 'silent' && clock - trip.time > 320) trip.activity++;
    }
    if (e.display != null) recent = e.display;
    return {
      capture: clock,
      display: e.display,
      evidence: e.evidence,
      state: e.state,
      supportAge: e.supportAge,
    };
  }
  return { push, hint };
}
