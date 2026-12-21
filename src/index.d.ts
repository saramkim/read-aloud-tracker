/** Original spelling and half-open UTF-16 offsets for String.slice(). */
export interface Word {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

export type TrackingState = 'reading' | 'held' | 'silent' | 'off_text' | 'uncertain' | 'ambiguous';

export interface Update {
  /** End of the current packet, in milliseconds since start or seek. */
  readonly timeMs: number;
  /** Suggested highlight. A prediction, never a completion signal. */
  readonly index: number | null;
  /** Slower position for navigation, retained between full decisions. */
  readonly position: number | null;
  readonly state: TrackingState;
  /** Only the highlight can change on interim frames. */
  readonly interim: boolean;
  /** Time of fresh acoustic support for position in this block, or null. */
  readonly evidenceTimeMs: number | null;
  /** Keep the previous highlight while resolving a viewport change. */
  readonly held: boolean;
}

export function tokenize(text: string): readonly Word[];

export interface Session {
  readonly words: readonly Word[];
  /** Signed 16-bit, mono, 16 kHz. Returns one update per complete 320 samples. */
  push(pcm: Int16Array): Update[];
  /** Discard pending samples and reset the clock at a zero-based word index. */
  seek(index: number): void;
  /** Optional hint after manual scrolling. Indices are inclusive. */
  setViewport(first: number, last: number): void;
  setViewport(clear: null): void;
}
export interface Tracker {
  createSession(text: string, options?: { start?: number }): Session;
}
export interface LoadOptions {
  /** Default is the bundled model. Pass verified bytes, a file path (Node) or URL. */
  model?: string | URL | Uint8Array;
}
export function loadTracker(options?: LoadOptions): Promise<Tracker>;

export interface MicrophoneOptions {
  onUpdate(update: Update): void;
  /** Called for failures after start resolves. Startup errors reject start. */
  onError?(error: Error): void;
  /** RMS amplitude in [0,1], measured over 20 ms. */
  onLevel?(rms: number): void;
  /** Directory containing the matching worker, audio worklet and model. */
  assets?: string | URL;
}
export interface Microphone extends Omit<Session, 'push'> {
  readonly listening: boolean;
  /** Call from a user gesture. Restarts any previous capture. */
  start(index?: number): Promise<void>;
  /** Release the stream, worker and audio context. Safe to call repeatedly. */
  stop(): void;
}
export function isMicrophoneSupported(): boolean;
export function createMicrophone(text: string, options: MicrophoneOptions): Microphone;
