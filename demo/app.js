import { createMicrophone, isMicrophoneSupported, tokenize } from '../dist/index.js';
import { playRecording } from './playback.js';

const $ = (selector) => document.querySelector(selector);
const passage = $('#passage'),
  micButton = $('#speak'),
  sampleButton = $('#sample');
const settings = $('#settings'),
  status = $('#status'),
  timer = $('#timer');
const canvas = $('canvas'),
  paint = canvas.getContext('2d');
const colors = ['#b2c3b6', '#3e8069'];
const levels = new Float32Array(100);
const clock = (seconds) =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
const chooseIcon = (button, icon, text) => {
  button.querySelector('use').setAttribute('href', '#' + icon);
  button.querySelector('span').textContent = text;
};
function waveform(level = 0) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w) return;
  const scale = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  paint.setTransform(scale, 0, 0, scale, 0, 0);
  paint.clearRect(0, 0, w, h);
  levels.copyWithin(0, 1);
  levels[levels.length - 1] = Math.min(1, Math.sqrt(level) * 2.1);
  const count = Math.min(100, Math.floor(w / 4));
  for (let k = 0; k < count; k++) {
    const v = levels[levels.length - count + k];
    const amp =
      v > 0 ? Math.max(1, 14 * v) : 1 + Math.sin(1.27 * k) ** 2 * (1.3 + 1.8 * Math.sin(k * 0.23) ** 2);
    paint.fillStyle = colors[+(v > 0.04)];
    paint.beginPath();
    paint.roundRect(((k + 0.5) * w) / count - 1, h / 2 - amp, 2, amp * 2, 1);
    paint.fill();
  }
}

let original,
  text,
  words,
  spans,
  selected = 0,
  highlighted = null,
  custom = false;
let canPlay = false;
let input,
  playback,
  mode = 'idle',
  token = 0,
  manualUntil = 0;
const sampleActive = () => ['loading', 'playing', 'paused'].includes(mode);
const micActive = () => ['request', 'listening'].includes(mode);

function changeMode(value, label) {
  mode = value;
  status.textContent = label;
  status.toggleAttribute('data-active', mode === 'playing' || mode === 'listening');
  status.toggleAttribute('data-error', mode === 'error');
  micButton.classList.toggle('recording', micActive());
  chooseIcon(
    micButton,
    micActive() ? 'stop' : 'mic',
    mode === 'request' ? 'Cancel' : mode === 'listening' ? 'Stop microphone' : 'Start microphone',
  );
  chooseIcon(
    sampleButton,
    custom ? 'book' : mode === 'playing' ? 'pause' : mode === 'loading' ? 'stop' : 'play',
    custom
      ? 'Sample text'
      : mode === 'playing'
        ? 'Pause sample'
        : mode === 'paused'
          ? 'Resume sample'
          : mode === 'loading'
            ? 'Cancel'
            : mode === 'ended'
              ? 'Replay sample'
              : 'Play sample',
  );
  timer.hidden = !sampleActive();
  if (!sampleActive() && !micActive()) {
    levels.fill(0);
    waveform();
  }
}
function stop(label = 'Ready') {
  token++;
  input?.stop();
  input = null;
  playback?.close();
  playback = null;
  $('#notice').hidden = true;
  changeMode('idle', label);
}
function error(reason) {
  stop();
  changeMode('error', 'Stopped');
  $('#notice').textContent = ['NotAllowedError', 'SecurityError'].includes(reason.name)
    ? 'Microphone access was denied. Allow it in your browser settings to retry, or play the sample.'
    : reason.name === 'NotFoundError'
      ? 'No microphone found. Connect one or play the sample.'
      : 'Tracking stopped. ' + reason.message;
  $('#notice').hidden = false;
}

function paintWord(index, follow = true) {
  if (index === highlighted) return;
  passage.querySelectorAll('.current,.near').forEach((el) => el.removeAttribute('class'));
  if (highlighted != null) spans[highlighted]?.removeAttribute('aria-current');
  highlighted = index;
  $('#count b').textContent = index === null ? '–' : String(index + 1);
  const el = spans[index];
  if (!el) return;
  el.className = 'current';
  el.setAttribute('aria-current', 'true');
  if ($('#mode').value === 'phrase') {
    for (const side of [-1, 1]) {
      const next = spans[index + side];
      if (next && next.offsetTop === el.offsetTop) next.className = 'near';
    }
  }
  const area = passage.getBoundingClientRect(),
    rect = el.getBoundingClientRect();
  if (
    follow &&
    $('#follow').checked &&
    performance.now() >= manualUntil &&
    (rect.top < area.top + 5 || rect.bottom > area.bottom - 19)
  ) {
    passage.scrollTop += rect.top - area.top - area.height * 0.32;
  }
}
function select(index) {
  if (mode === 'request' || mode === 'loading') stop();
  spans[selected].tabIndex = -1;
  selected = index;
  spans[selected].tabIndex = 0;
  if (mode === 'ended' || mode === 'error') stop();
  input?.seek(index);
  playback?.seek(index);
  paintWord(index, false);
}
function update(event) {
  const { index, state } = event;
  if (index != null && index !== selected) {
    spans[selected].tabIndex = -1;
    selected = index;
    spans[selected].tabIndex = 0;
  }
  paintWord(index);
  if (mode === 'listening' && !event.interim) {
    const label =
      state === 'ambiguous'
        ? 'Repeated phrase'
        : state === 'silent'
          ? 'Listening'
          : index === null
            ? 'Finding your place'
            : 'Tracking';
    if (label !== status.textContent) status.textContent = label;
  }
}

function showText(value) {
  stop();
  text = value;
  custom = value !== original;
  words = tokenize(text);
  highlighted = null;
  selected = 0;
  spans = [];
  passage.replaceChildren();
  sampleButton.disabled = custom ? false : !canPlay;
  let p = document.createElement('p');
  passage.append(p);
  let prior = 0;
  for (const [i, word] of words.entries()) {
    const gap = text.slice(prior, word.start);
    if (gap.includes('\n')) {
      const [end, ...lines] = gap.split(/\r?\n+/);
      p.append(end);
      for (const line of lines) {
        p = document.createElement('p');
        passage.append(p);
        p.append(line);
      }
    } else p.append(gap);
    const el = document.createElement('span');
    el.dataset.index = String(i);
    el.textContent = word.text;
    el.tabIndex = i === 0 ? 0 : -1;
    el.setAttribute('role', 'button');
    spans.push(el);
    p.append(el);
    prior = word.end;
  }
  p.append(text.slice(prior));
  $('#heading').textContent = custom ? 'Your passage' : 'Shasta Rambles';
  $('#collection span').textContent = custom ? 'Custom text' : 'Steep Trails';
  $('#byline').textContent = custom
    ? words.length + (words.length === 1 ? ' word · English' : ' words · English')
    : 'John Muir  ·  1918';
  $('#count span').textContent = words.length;
  $('#edit span').textContent = custom ? 'Edit text' : 'Use my text';
  changeMode('idle', 'Ready');
  manualUntil = 0;
  paintWord(0, false);
  passage.scrollTop = 0;
  updateScrollCue();
}

passage.addEventListener('click', (event) => {
  if (event.target.dataset.index !== undefined && !window.getSelection()?.toString())
    select(Number(event.target.dataset.index));
});
passage.addEventListener('keydown', (event) => {
  const i = Number(event.target.dataset.index);
  if (!Number.isInteger(i)) return;
  if (['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    select(i);
    return;
  }
  const dest = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: words.length - 1 }[event.key];
  if (spans[dest]) {
    event.preventDefault();
    spans[dest].focus();
  }
});
for (const name of ['wheel', 'touchmove'])
  passage.addEventListener(
    name,
    () => {
      manualUntil = performance.now() + 3000;
    },
    { passive: true },
  );

micButton.onclick = async () => {
  if (micActive()) {
    stop('Stopped');
    return;
  }
  if (mode === 'ended') select(0);
  stop();
  const revision = token;
  changeMode('request', 'Starting…');
  try {
    input = createMicrophone(text, { onUpdate: update, onLevel: waveform, onError: error });
    await input.start(selected);
    if (revision === token) changeMode('listening', 'Listening');
  } catch (reason) {
    if (revision === token) error(reason);
  }
};
sampleButton.onclick = () => {
  if (custom) {
    showText(original);
    return;
  }
  if (mode === 'loading') {
    stop();
    return;
  }
  if (mode === 'playing') {
    playback.pause();
    changeMode('paused', 'Paused');
    return;
  }
  if (mode === 'paused') {
    playback.resume();
    changeMode('playing', 'Playing');
    return;
  }
  if (mode === 'ended') select(0);
  stop();
  timer.textContent = '0:00';
  changeMode('loading', 'Preparing…');
  try {
    playback = playRecording(text, selected, {
      onStart: () => changeMode('playing', 'Playing'),
      onUpdate: update,
      onTime(at, duration, samples, k) {
        timer.textContent = clock(at) + ' / ' + clock(Math.ceil(duration));
        let power = 0;
        for (let j = Math.max(0, k - 320); j < k; j++) power += samples[j] ** 2;
        waveform(Math.sqrt(power / 320) / 32768);
      },
      onEnd() {
        playback = null;
        changeMode('ended', 'Sample ended');
      },
      onError: error,
    });
  } catch (reason) {
    error(reason);
  }
};
$('#restart').onclick = () => {
  stop();
  select(0);
  passage.scrollTop = 0;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'playing') sampleButton.click();
  if (document.hidden && mode === 'loading') stop();
  if (document.hidden && micActive()) stop('Stopped');
});
window.addEventListener('pagehide', () => stop());

function toggleSettings(open) {
  settings.hidden = !open;
  $('#size').setAttribute('aria-expanded', String(open));
}
$('#size').onclick = () => toggleSettings(settings.hidden);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !settings.hidden) {
    toggleSettings(false);
    $('#size').focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.settings')) toggleSettings(false);
});
function size(delta) {
  const value = Math.max(18, Math.min(36, Number($('#font').value) + delta));
  $('#smaller').disabled = value <= 18;
  $('#larger').disabled = value >= 36;
  $('#font').value = value;
  document.documentElement.style.setProperty('--size', value + 'px');
  updateScrollCue();
}
$('#smaller').onclick = () => size(-2);
$('#larger').onclick = () => size(2);
$('#mode').onchange = () => {
  passage.dataset.style = $('#mode').value;
  const prior = highlighted;
  highlighted = undefined;
  paintWord(prior);
};
const area = $('textarea');
area.oninput = () => {
  const tokens = tokenize(area.value);
  const n = tokens.length;
  const tooLong = tokens.some((w) => w.end - w.start > 512);
  $('#wordCount').textContent = n + ' word' + (n === 1 ? '' : 's');
  $('#apply').disabled = !n || n > 5000 || tooLong;
  area.setCustomValidity(n > 5000 ? 'For the demo, choose up to 5,000 words.' : '');
  if (n > 5000) $('#wordCount').textContent = 'Choose up to 5,000 words.';
  if (tooLong) $('#wordCount').textContent = 'Split words longer than 512 characters.';
};
for (const [trigger, dialog] of [
  ['#edit', '#editor'],
  ['#about', '#guide'],
  ['#quick', '#developer'],
]) {
  $(trigger).onclick = () => {
    if (mode === 'playing') sampleButton.click();
    if (micActive() || mode === 'loading') stop();
    $(dialog).showModal();
    if (dialog === '#editor') {
      if (custom) area.value = text;
      area.oninput();
      area.focus();
    }
  };
}
for (const button of document.querySelectorAll('.close,.cancel'))
  button.onclick = () => button.closest('dialog').close();
$('#editor form').onsubmit = (event) => {
  event.preventDefault();
  if ($('#apply').disabled) return;
  showText(area.value.trim());
  $('#editor').close();
};
$('#restore').onclick = () => {
  showText(original);
  $('#editor').close();
};
for (const button of document.querySelectorAll('.snippet button'))
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);
      $('#copyStatus').textContent = 'Copied';
    } catch {
      $('#copyStatus').textContent = 'Select the code to copy it manually.';
    }
  };
function updateScrollCue() {
  passage.classList.toggle('more', passage.scrollHeight > passage.clientHeight + passage.scrollTop + 4);
}
passage.addEventListener('scroll', updateScrollCue, { passive: true });
new ResizeObserver(updateScrollCue).observe(passage);
document.fonts.ready.then(updateScrollCue);
new ResizeObserver(() => waveform()).observe(canvas);
try {
  const response = await fetch(new URL('../sample/shasta.txt', import.meta.url));
  if (!response.ok) throw Error('Could not load the passage');
  original = (await response.text()).trim();
  showText(original);
  $('#restart').disabled = $('#edit').disabled = false;
  micButton.disabled = !isMicrophoneSupported();
  canPlay = !!(
    globalThis.crypto?.subtle &&
    typeof AudioContext === 'function' &&
    typeof Worker === 'function' &&
    typeof DecompressionStream === 'function' &&
    typeof WebAssembly === 'object'
  );
  sampleButton.disabled = !canPlay;
  if (micButton.disabled) {
    $('#instruction').textContent = !globalThis.isSecureContext
      ? 'Open this demo on localhost or HTTPS to use audio.'
      : sampleButton.disabled
        ? 'Audio is unavailable in this browser. Try a current browser with Web Audio.'
        : 'Microphone capture is unavailable in this browser. You can still play the sample.';
  }
} catch (reason) {
  error(reason);
}
