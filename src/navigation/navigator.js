import { bearing } from './bearing.js';
import { arrival } from './arrival.js';
import { coast } from './coast.js';

// Causal policy for a continuous position and discrete changes of passage.
// No evidence from the highlighted output is fed back into acoustic search.
export function navigator(
  anchor,
  {
    lead,
    margin = 0.07,
    window,
    near,
    returning,
    local,
    moving,
    travel,
    ballast,
    advance,
    confirm,
    grace,
    twins,
    bridge,
    free,
    forget,
    express,
    price,
    long,
    deadline,
    short,
    relevance,
    guard,
    rapid,
    speed,
  },
  words,
) {
  const forward = 0.075,
    trail = 0.1,
    lift = 0.33,
    drop = 8,
    reverse = 0.36,
    fade = 0.94,
    friction = 1.8;
  const reliable = speed ? bearing(speed) : null;
  const arrived = rapid ? arrival(words, rapid) : null;
  const canMove = guard ? coast(anchor, guard) : null;
  let held = anchor,
    shown = -1,
    last = -1,
    age = 100,
    lit = 0,
    empty = 0;
  let challenger = -1,
    charge = 0,
    rank = 0,
    strong = 0,
    release = 0;
  let protection = 1,
    dark = 0;
  let paired = 0,
    verified = false;
  function parallel(w) {
    if (!twins || Math.abs(w - held) < 4) return -1;
    // Repeated or equivalent phrases cannot justify a move by themselves.
    for (let i = held; i <= held + 1; i++) {
      if (words[i] !== words[w]) continue;
      let j = 1,
        k = 1;
      while (j < 6 && i >= j && words[i - j] === words[w - j]) j++;
      while (k < 3 && words[i + k] && words[i + k] === words[w + k]) k++;
      if (j + k - 1 >= twins) return i;
    }
    return -1;
  }
  function candidate(w) {
    return Math.abs(w - held) <= 1;
  }
  return (x, ids, y) => {
    const raw = x[3],
      outside = y[4] + y[5],
      gap = y[6];
    const poor = reliable?.update(x, ids, y, held) ?? 0;
    const relax = poor ? Math.max(0.03, 1 - poor * (reliable.dilute + reliable.relief)) : 1;
    age++;
    if (shown >= 0) {
      lit++;
      dark = 0;
    } else dark++;
    // Continuity decays when the acoustic filters depart, before a new
    // phrase can be decoded. It is not a speed estimate during silence.
    const tracking = (Number(candidate(x[0])) + Number(candidate(x[6])) + Number(candidate(x[7]))) / 3;
    protection = fade * protection + (1 - fade) * tracking * (1 - outside);
    let best = -1,
      top = -Infinity,
      keep = 0,
      support = 0,
      runner = -1;
    for (let i = 0; i < 4; i++) {
      const w = ids[i];
      if (w < 0) continue;
      const d = w - held,
        z = 21 + 5 * i;
      const now = y[i],
        recent = y[z + 4];
      let value = now + trail * recent + (raw === w ? forward : 0);
      if (d === 0) {
        keep = value;
        support = now + 0.28 * recent;
      } else {
        if (d > 0) value -= lead * relax * y[z] + (d > 1 ? near * y[z + 1] : 0);
        if (y.length > 41) {
          const a = 41 + 5 * i;
          value += deadline * y[a + 1] + short * y[a + 2];
          if (d > 0) value -= long * relax * y[a];
        }
        if (d < 0) {
          value -= reverse;
          if (d === -1) value -= returning * protection;
        }
        if (poor && d === 1) value += poor * reliable.light * recent;
        if (poor && d > 1) value -= poor * reliable.tax;
        if (w === last && age < 18) value -= 0.46;
        if (raw !== w && d !== 1) value -= 0.22;
        if (shown >= 0) value -= margin;
      }
      if (d === 1) runner = i;
      if (value > top) {
        top = value;
        best = i;
      }
    }
    const word = ids[best],
      d = word - held;
    const point = d < 0 || d > 1 ? word : ids[0];
    const change = point - held;
    let jump = false;
    if (change < 0 || change > 1) {
      const slot = d < 0 || d > 1 ? best : 0;
      const j = 21 + slot * 5;
      const far = y[j + 2];
      const moves = point === challenger + 1 && challenger >= 0;
      if (Math.abs(point - challenger) > 1) {
        charge = 0;
        rank = 0;
        strong = 0;
      }
      // Votes for a far location must carry *both* local evidence and
      // sustained passage agreement. Support cannot grow during a gap.
      const agreement =
        (Number(Math.abs(x[0] - point) < 2) +
          Number(Math.abs(x[6] - point) < 2) +
          Number(Math.abs(x[7] - point) < 2)) /
        3;
      const good = y[slot] + 0.48 * y[j + 4];
      const gain = good + 0.35 * agreement - 0.18 - friction * far - 0.45 * outside;
      if (moves && rank > 3 && strong > 1) {
        charge += advance;
        rank = 0;
      }
      charge = Math.max(0, 0.987 * charge + gain);
      strong = gain > 0.6 ? strong + 1 : Math.max(0, strong - 0.5);
      rank++;
      challenger = point;
      const threshold = change === 2 ? moving : change === -1 ? local : travel + ballast * protection;
      // When we have no lock, the last painted word is a stale prior.
      // Waiting for another long run would compound recovery latency.
      const lost = Math.min(1, Math.max(0, (dark - free) / forget));
      const floor = (1 - lost) * threshold + lost * price;
      const backed = agreement > 0.65 && gain > 0.8 && protection < 0.3;
      jump =
        charge >= floor * (backed ? 1 - express : 1) &&
        far <= confirm + 0.32 * lost &&
        good > 0.3 - 0.1 * lost;
    } else {
      challenger = -1;
      charge = rank = strong = 0;
    }
    let accept = top > outside * 0.27;
    if (raw < 0 || shown < 0) {
      const cut = shown < 0 ? lift + 0.37 * outside + 0.07 * gap : 0.16 + 0.46 * outside + 0.06 * gap;
      if (top < cut && !(shown < 0 && word === raw && top > 0.22)) accept = false;
    }
    let next = word;
    const safe = canMove?.(x, ids, y, held, best, dark) ?? true;
    if (d > 1 || d < 0 || !safe) {
      jump &&= safe;
      const match = parallel(word);
      if (match >= 0 && !jump) next = match;
      else if (!jump) {
        accept = false;
        if (
          bridge &&
          d === 2 &&
          runner >= 0 &&
          y[runner] > bridge &&
          y[runner] > keep &&
          y[21 + 5 * runner] < 0.12
        ) {
          next = held + 1;
          accept = true;
        }
      }
    }
    const destination = arrived?.(x, ids, y, held) ?? -1;
    if (destination >= 0) {
      next = destination;
      accept = true;
    }
    if (reliable && accept && !reliable.approve(next, held, x, ids, y, dark, poor)) accept = false;
    let unrelated = false;
    if (relevance?.opening) {
      // Before locking to this script, a plausible first syllable can
      // match many arbitrary prompts. Count agreement while reading
      // normally, not elapsed time or the number of displayed words.
      if (!verified) {
        const j = ids.indexOf(raw);
        if (raw >= 0 && j >= 0 && y[j] + 0.5 * y[25 + 5 * j] > 0.6 && y[5] < 0.08) paired++;
        else paired = Math.max(0, paired - 0.6);
        verified = paired >= relevance.opening || x[5] > 0;
      }
      if (!verified && raw < 0 && (y[5] > relevance.off || x[17] > relevance.out)) {
        accept = false;
        unrelated = true;
      }
    }
    if (accept) {
      if (next !== held) {
        if (Math.abs(next - held) > 1) protection = 0.8;
        last = held;
        held = next;
        age = 0;
      }
      empty = release = 0;
      return (shown = next);
    }
    if ((raw < 0 && support < 0.16) || outside > 0.75 || gap > 0.96) empty++;
    else empty = 0;
    if (raw !== held && keep < 0.07 && d !== 0) release++;
    else release = 0;
    if (unrelated || (empty >= drop && lit >= window) || empty >= drop * 2 || release >= grace) {
      lit = 0;
      shown = -1;
    }
    return shown;
  };
}
