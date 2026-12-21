// Literal URLs let bundlers copy and fingerprint individual resources.
// A directory URL is useful for static hosting, subpaths and stricter CSPs.
export function assetURLs(base) {
  if (base !== undefined) {
    if (!(base instanceof URL) && (typeof base !== 'string' || !base.trim()))
      throw new TypeError('Expected an asset directory URL');
    const dir = new URL(base, globalThis.document?.baseURI ?? import.meta.url);
    if (!dir.pathname.endsWith('/')) dir.pathname += '/';
    return {
      model: new URL('english.bin', dir),
      worker: new URL('tracker.worker.js', dir),
      worklet: new URL('pcm.worklet.js', dir),
    };
  }
  return {
    model: new URL('./assets/english.bin', import.meta.url),
    worker: new URL('./assets/tracker.worker.js', import.meta.url),
    worklet: new URL('./assets/pcm.worklet.js?no-inline', import.meta.url),
  };
}
