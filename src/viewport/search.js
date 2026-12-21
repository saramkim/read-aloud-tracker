// One call per complete 40 ms capture. A user gesture is delivered after
// the packet that straddles it, so no pre-gesture sound can confirm it.
export function searchView(base, make, anchor) {
  let recent = anchor,
    build,
    pending,
    bridge,
    count = 0;
  function hint(range) {
    pending = bridge = null;
    if (range == null) return;
    const [left, right] = range;
    if (right - left >= 192 || (recent >= left - 4 && recent <= right + 4)) return;
    build ??= make();
    if (!build.repeated(left, right)) return;

    pending = {
      left,
      right,
      locate: build(left, right, recent),
      ticks: 0,
      active: 0,
      gain: 0,
      margin: 0,
      last: -100,
      run: 0,
      inside: 0,
    };
    return true;
  }
  function push(pcm) {
    if (!(pcm instanceof Int16Array) || pcm.length !== 640) throw Error('Expected one 40 ms packet');
    count += 40;
    let e = base.stepPcm(pcm);
    if (e.display != null) recent = e.display;
    if (bridge) {
      const p = bridge;
      for (let i = 0; i < 640; i += 160) {
        const r = p.locate(pcm.subarray(i, i + 160));

        if (
          r &&
          r.sil < 0.82 &&
          r.word <= p.right &&
          r.word >= p.last - 1 &&
          r.word <= p.last + 2 &&
          r.mass > 0.3
        ) {
          p.last = r.word;
          p.fresh = count;
        }
      }
      if (e.display === p.last && e.evidence) bridge = null;
      if (bridge && count - p.fresh <= 120 && e.display !== p.last) {
        recent = p.last;
        e = { display: recent, evidence: false, state: 'held' };
      }
      if (count >= p.until) bridge = null;
    }
    if (pending) {
      const p = pending;
      if (e.display != null && e.display >= p.left && e.display <= p.right) {
        if (++p.inside >= 3) {
          pending = null;
        }
      } else p.inside = 0;
      for (let i = 0; pending && i < 640; i += 160) {
        const r = p.locate(pcm.subarray(i, i + 160));
        p.ticks++;

        if (!r || r.sil > 0.78) continue;
        p.active++;
        p.gain += r.gain;
        p.margin += r.gain - r.rival;
        p.run = r.mass >= 0.5 ? (r.word >= p.last && r.word <= p.last + 1 ? p.run + 1 : 1) : 0;
        p.last = r.word;
        if (r.word > p.right) {
          p.run = 0;
          continue;
        }
        if (
          p.active < 14 ||
          p.run < 3 ||
          p.gain < 5 ||
          r.mass < 0.52 ||
          r.support < 0.78 ||
          p.margin < 1.5
        )
          continue;
        {
          for (let j = i + 160; j < 640; j += 160) {
            p.locate(pcm.subarray(j, j + 160));
          }
          bridge = { locate: p.locate, right: p.right, last: r.word, until: count + 960, fresh: count };
        }
        recent = r.word;
        base.seek(recent);

        pending = null;
        e = { display: recent, evidence: false, state: 'held' };
      }
      if (pending && p.ticks >= 240) {
        pending = null;
      }
    }
    return {
      capture: count,
      display: e.display,
      evidence: e.evidence,
      state: e.state,
      supportAge: e.supportAge,
    };
  }
  return { hint, push };
}
