/** Tiny synthesized sound effects and a soft ambient loop (WebAudio, no audio files, user-toggleable). */
type Sfx = 'click' | 'step' | 'collect' | 'success' | 'fail' | 'levelup' | 'pop';

let ctx: AudioContext | null = null;
let sfxOn = true;
let musicOn = false;
let musicTimer: number | undefined;
let master: GainNode | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = audio();
  if (!c || !master) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);

export function playSfx(name: Sfx) {
  if (!sfxOn) return;
  switch (name) {
    case 'click':
      tone(NOTE(76), 0, 0.08, 'triangle', 0.12);
      break;
    case 'step':
      tone(NOTE(64), 0, 0.07, 'sine', 0.1);
      break;
    case 'pop':
      tone(NOTE(81), 0, 0.1, 'sine', 0.14);
      break;
    case 'collect':
      tone(NOTE(79), 0, 0.09, 'triangle');
      tone(NOTE(86), 0.08, 0.14, 'triangle');
      break;
    case 'success':
      [72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), i * 0.1, 0.25, 'triangle'));
      break;
    case 'fail':
      tone(NOTE(62), 0, 0.18, 'sine', 0.14);
      tone(NOTE(57), 0.14, 0.26, 'sine', 0.12);
      break;
    case 'levelup':
      [67, 72, 76, 79, 84, 88].forEach((n, i) => tone(NOTE(n), i * 0.09, 0.3, 'triangle'));
      break;
  }
}

export function setSfxEnabled(on: boolean) {
  sfxOn = on;
}

const MELODY = [60, 64, 67, 71, 69, 64, 62, 65, 69, 67, 64, 60];
export function setMusicEnabled(on: boolean) {
  musicOn = on;
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = undefined;
  if (!on) return;
  let i = 0;
  const next = () => {
    if (!musicOn) return;
    tone(NOTE(MELODY[i % MELODY.length] - 12), 0, 1.6, 'sine', 0.05);
    if (i % 2 === 0) tone(NOTE(MELODY[i % MELODY.length]), 0.2, 1.2, 'triangle', 0.035);
    i++;
  };
  next();
  musicTimer = window.setInterval(next, 1800);
}

/** Optional read-aloud for Rako's speech bubbles (Web Speech API). */
export function speak(text: string, lang: 'id' | 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'id' ? 'id-ID' : 'en-US';
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}
export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
