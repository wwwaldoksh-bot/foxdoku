import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';

export type SoundKind = 'x' | 'erase' | 'fox' | 'error' | 'hint' | 'win' | 'tap';

// ============================================================================
// NATIVE ANDROID / iOS AUDIO PLAYERS (Bundled organic fox vocal WAV assets)
// ============================================================================
const NATIVE_SOURCES = {
  yip1: require('../../assets/sounds/fox_yip_1.wav'),
  yip2: require('../../assets/sounds/fox_yip_2.wav'),
  yip3: require('../../assets/sounds/fox_yip_3.wav'),
  win: require('../../assets/sounds/fox_giggle_win.wav'),
  error: require('../../assets/sounds/fox_whine_error.wav'),
  hint: require('../../assets/sounds/fox_chirp_hint.wav'),
  x: require('../../assets/sounds/tile_x.wav'),
  erase: require('../../assets/sounds/tile_erase.wav'),
  praise_sharp: require('../../assets/sounds/praise_sharp.wav'),
  praise_incredible: require('../../assets/sounds/praise_incredible.wav'),
  praise_brilliant: require('../../assets/sounds/praise_brilliant.wav'),
  praise_genius: require('../../assets/sounds/praise_genius.wav'),
  praise_unstoppable: require('../../assets/sounds/praise_unstoppable.wav'),
  praise_dominating: require('../../assets/sounds/praise_dominating.wav'),
  praise_outstanding: require('../../assets/sounds/praise_outstanding.wav'),
  praise_invincible: require('../../assets/sounds/praise_invincible.wav'),
} as const;

type NativeKey = keyof typeof NATIVE_SOURCES;
const nativePlayers: Partial<Record<NativeKey, AudioPlayer>> = {};
let audioModeConfigured = false;
let yipCursor = 0;

function playNativeAsset(key: NativeKey): void {
  try {
    if (!audioModeConfigured) {
      audioModeConfigured = true;
      setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    }
    let player = nativePlayers[key];
    if (!player) {
      player = createAudioPlayer(NATIVE_SOURCES[key]);
      nativePlayers[key] = player;
    }
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Graceful no-op on unsupported environments
  }
}

// ============================================================================
// WEB AUDIO FORMANT FOX VOCAL SYNTHESIZER (Zero latency, 100% offline)
// ============================================================================
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.4);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

function playWebChime(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  delaySec = 0,
  peakGain = 0.055
): void {
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

/**
 * Synthesizes an organic fox vocal syllable using a sawtooth/triangle glottal
 * source shaped by dual vocal formant bandpass filters + a soft breathy puff.
 */
function playWebFoxSyllable(
  ctx: AudioContext,
  opts: {
    delay?: number;
    dur: number;
    fStart: number;
    fPeak: number;
    fEnd: number;
    peakAt?: number;
    formant1?: number;
    formant2?: number;
    breath?: number;
    gain?: number;
  }
): void {
  const {
    delay = 0,
    dur,
    fStart,
    fPeak,
    fEnd,
    peakAt = 0.36,
    formant1 = 1180,
    formant2 = 2500,
    breath = 0.045,
    gain = 0.22,
  } = opts;

  const t0 = ctx.currentTime + delay;
  const tPeak = t0 + dur * peakAt;
  const tEnd = t0 + dur;

  // 1. Glottal voice oscillators (warm harmonic body)
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc2.type = 'triangle';

  osc1.frequency.setValueAtTime(fStart, t0);
  osc1.frequency.exponentialRampToValueAtTime(fPeak, tPeak);
  osc1.frequency.exponentialRampToValueAtTime(fEnd, tEnd);

  osc2.frequency.setValueAtTime(fStart * 1.004, t0);
  osc2.frequency.exponentialRampToValueAtTime(fPeak * 1.004, tPeak);
  osc2.frequency.exponentialRampToValueAtTime(fEnd * 1.004, tEnd);

  // Subtle cute vocal vibrato
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.setValueAtTime(28, t0);
  lfoGain.gain.setValueAtTime(fPeak * 0.022, t0);
  lfo.connect(lfoGain);
  lfoGain.connect(osc1.frequency);

  // Voice amplitude envelope
  const voiceEnv = ctx.createGain();
  voiceEnv.gain.setValueAtTime(0.0001, t0);
  voiceEnv.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.022, dur * 0.14));
  voiceEnv.gain.exponentialRampToValueAtTime(gain * 0.72, tPeak + dur * 0.12);
  voiceEnv.gain.exponentialRampToValueAtTime(0.0001, tEnd);

  const osc1Mix = ctx.createGain();
  osc1Mix.gain.setValueAtTime(0.42, t0);
  const osc2Mix = ctx.createGain();
  osc2Mix.gain.setValueAtTime(0.58, t0);

  osc1.connect(osc1Mix);
  osc2.connect(osc2Mix);
  osc1Mix.connect(voiceEnv);
  osc2Mix.connect(voiceEnv);

  // Dual mammal vocal formant filters + warm lowpass body
  const f1 = ctx.createBiquadFilter();
  f1.type = 'bandpass';
  f1.frequency.setValueAtTime(formant1, t0);
  f1.Q.setValueAtTime(2.5, t0);

  const f2 = ctx.createBiquadFilter();
  f2.type = 'bandpass';
  f2.frequency.setValueAtTime(formant2, t0);
  f2.Q.setValueAtTime(3.0, t0);

  const bodyLp = ctx.createBiquadFilter();
  bodyLp.type = 'lowpass';
  bodyLp.frequency.setValueAtTime(1850, t0);

  const f1Gain = ctx.createGain();
  f1Gain.gain.setValueAtTime(0.85, t0);
  const f2Gain = ctx.createGain();
  f2Gain.gain.setValueAtTime(0.35, t0);
  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.55, t0);

  voiceEnv.connect(f1);
  voiceEnv.connect(f2);
  voiceEnv.connect(bodyLp);
  f1.connect(f1Gain);
  f2.connect(f2Gain);
  bodyLp.connect(bodyGain);
  f1Gain.connect(ctx.destination);
  f2Gain.connect(ctx.destination);
  bodyGain.connect(ctx.destination);

  // 2. Soft breathy attack puff (makes it feel furry & alive!)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'bandpass';
  airFilter.frequency.setValueAtTime(2200, t0);
  airFilter.Q.setValueAtTime(1.3, t0);
  const airEnv = ctx.createGain();
  airEnv.gain.setValueAtTime(0.0001, t0);
  airEnv.gain.linearRampToValueAtTime(breath, t0 + 0.012);
  airEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.09, dur * 0.6));
  noise.connect(airFilter);
  airFilter.connect(airEnv);
  airEnv.connect(ctx.destination);

  osc1.start(t0);
  osc2.start(t0);
  lfo.start(t0);
  noise.start(t0);

  const stopAt = tEnd + 0.03;
  osc1.stop(stopAt);
  osc2.stop(stopAt);
  lfo.stop(stopAt);
  noise.stop(stopAt);
}

function playWebSound(kind: SoundKind): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (kind) {
      case 'tap':
        playWebChime(ctx, 480, 0.055, 0, 0.04);
        break;
      case 'x':
        playWebChime(ctx, 560, 0.065, 0, 0.05);
        break;
      case 'erase':
        playWebChime(ctx, 370, 0.06, 0, 0.04);
        break;
      case 'fox': {
        // Rotate across 3 playful fox "Yip!" variations
        const variants = [
          { dur: 0.18, fStart: 640, fPeak: 1460, fEnd: 920, chime: 783.99 },
          { dur: 0.17, fStart: 720, fPeak: 1580, fEnd: 1020, chime: 880.0 },
          { dur: 0.2, fStart: 590, fPeak: 1350, fEnd: 860, chime: 1046.5 },
        ];
        const v = variants[yipCursor % variants.length];
        yipCursor++;
        playWebFoxSyllable(ctx, {
          dur: v.dur,
          fStart: v.fStart,
          fPeak: v.fPeak,
          fEnd: v.fEnd,
          peakAt: 0.36,
          gain: 0.24,
        });
        playWebChime(ctx, v.chime, 0.2, 0.03, 0.045);
        break;
      }
      case 'hint':
        // Curious rising fox chirp ("Mrrp?")
        playWebFoxSyllable(ctx, {
          dur: 0.15,
          fStart: 520,
          fPeak: 1280,
          fEnd: 1160,
          peakAt: 0.72,
          formant1: 1120,
          formant2: 2420,
          gain: 0.2,
        });
        playWebChime(ctx, 880, 0.18, 0.02, 0.04);
        break;
      case 'error':
        // Gentle disappointed fox whimper ("Mmm-oww...")
        playWebFoxSyllable(ctx, {
          dur: 0.27,
          fStart: 740,
          fPeak: 810,
          fEnd: 320,
          peakAt: 0.16,
          formant1: 720,
          formant2: 1650,
          breath: 0.055,
          gain: 0.22,
        });
        break;
      case 'win': {
        // Happy staccato fox giggle/chatter ("Yip-yip-yip-yiiiip!") + celebratory chimes
        const laughs = [
          { delay: 0.0, dur: 0.11, fStart: 760, fPeak: 1280, fEnd: 880 },
          { delay: 0.12, dur: 0.11, fStart: 860, fPeak: 1420, fEnd: 980 },
          { delay: 0.24, dur: 0.11, fStart: 950, fPeak: 1560, fEnd: 1080 },
          { delay: 0.37, dur: 0.24, fStart: 980, fPeak: 1720, fEnd: 1050 },
        ];
        for (const s of laughs) {
          playWebFoxSyllable(ctx, { ...s, peakAt: 0.35, gain: 0.22 });
        }
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          playWebChime(ctx, freq, 0.34, 0.05 + idx * 0.11, 0.055);
        });
        break;
      }
    }
  } catch {
    // Ignore autoplay restrictions cleanly
  }
}

export function playSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  if (Platform.OS === 'web') {
    playWebSound(kind);
    return;
  }

  switch (kind) {
    case 'fox': {
      const yips: NativeKey[] = ['yip1', 'yip2', 'yip3'];
      const chosen = yips[yipCursor % yips.length];
      yipCursor++;
      playNativeAsset(chosen);
      break;
    }
    case 'win':
      playNativeAsset('win');
      break;
    case 'error':
      playNativeAsset('error');
      break;
    case 'hint':
      playNativeAsset('hint');
      break;
    case 'x':
    case 'tap':
      playNativeAsset('x');
      break;
    case 'erase':
      playNativeAsset('erase');
      break;
  }
}

export function triggerHaptic(
  kind: 'light' | 'medium' | 'success' | 'error',
  enabled: boolean
): void {
  if (!enabled || Platform.OS === 'web') return;
  try {
    if (kind === 'light') {
      Haptics.selectionAsync().catch(() => {});
    } else if (kind === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else if (kind === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    } else if (kind === 'error') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
    }
  } catch {
    // Graceful no-op on unsupported simulators
  }
}

// ============================================================================
// INDEPENDENT ZEN KOTO BACKGROUND MUSIC CONTROLLER
// ============================================================================
const ZEN_MUSIC_SOURCE = require('../../assets/sounds/zen_koto_loop.wav');
let nativeMusicPlayer: AudioPlayer | null = null;
let webMusicTimer: ReturnType<typeof setInterval> | null = null;
let webMusicStep = 0;

const KOTO_SCALE = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 440.0, 392.0, 493.88];

function playWebKotoNote(freq: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    harm.frequency.setValueAtTime(freq * 2, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(0.028, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.3);
    harmGain.gain.setValueAtTime(0.0001, t0);
    harmGain.gain.linearRampToValueAtTime(0.009, t0 + 0.015);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.75);
    osc.connect(gain);
    harm.connect(harmGain);
    gain.connect(ctx.destination);
    harmGain.connect(ctx.destination);
    osc.start(t0);
    harm.start(t0);
    osc.stop(t0 + 2.35);
    harm.stop(t0 + 0.8);
  } catch {
    // Ignore autoplay blocks
  }
}

export function setZenMusicEnabled(enabled: boolean): void {
  if (Platform.OS === 'web') {
    if (enabled) {
      if (!webMusicTimer) {
        playWebKotoNote(KOTO_SCALE[webMusicStep++ % KOTO_SCALE.length]);
        webMusicTimer = setInterval(() => {
          playWebKotoNote(KOTO_SCALE[webMusicStep++ % KOTO_SCALE.length]);
        }, 1450);
      }
    } else if (webMusicTimer) {
      clearInterval(webMusicTimer);
      webMusicTimer = null;
    }
    return;
  }

  try {
    if (enabled) {
      if (!audioModeConfigured) {
        audioModeConfigured = true;
        setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
      }
      if (!nativeMusicPlayer) {
        nativeMusicPlayer = createAudioPlayer(ZEN_MUSIC_SOURCE);
        nativeMusicPlayer.loop = true;
        nativeMusicPlayer.volume = 0.32;
      }
      nativeMusicPlayer.play();
    } else if (nativeMusicPlayer) {
      nativeMusicPlayer.pause();
    }
  } catch {
    // Graceful no-op
  }
}

// ============================================================================
// MEOWDOKU-EXACT ANNOUNCER PRAISE LADDER (Spoken Aloud + Pastel Bubble Pop-Up!)
// ============================================================================
export type PraiseCallout = {
  id: number;
  text: string;
  color: string;
  shadowColor: string;
  sticker?: string;
};

// Exact escalating announcer ladder observed in reference gameplay video
const PRAISE_LADDER: readonly {
  text: string;
  color: string;
  shadowColor: string;
  sticker?: string;
}[] = [
  { text: 'Sharp', color: '#4FA296', shadowColor: '#2E6E64' },
  { text: 'Incredible', color: '#38BDF8', shadowColor: '#0284C7', sticker: '🥳' },
  { text: 'Brilliant', color: '#38BDF8', shadowColor: '#0369A1', sticker: '🎓👍' },
  { text: 'Genius!', color: '#F59E0B', shadowColor: '#B45309', sticker: '😘' },
  { text: 'Unstoppable', color: '#FBBF24', shadowColor: '#B45309', sticker: '🔥' },
  { text: 'Dominating', color: '#F97316', shadowColor: '#C2410C', sticker: '🥳' },
  { text: 'Outstanding', color: '#A78BFA', shadowColor: '#6D28D9', sticker: '🌟' },
  { text: 'Invincible', color: '#EC4899', shadowColor: '#BE185D', sticker: '👑' },
];

let praiseCounter = 0;

export function pickPraiseCallout(
  foxesFound: number,
  _boardSize: number
): PraiseCallout | null {
  // Exact reference behavior: announcer praise starts on the 3rd fox found (never 1st or 2nd!)
  if (foxesFound < 3) return null;
  const idx = Math.min(PRAISE_LADDER.length - 1, foxesFound - 3);
  const tier = PRAISE_LADDER[idx];
  return {
    id: ++praiseCounter,
    text: tier.text,
    color: tier.color,
    shadowColor: tier.shadowColor,
    sticker: tier.sticker,
  };
}

const PRAISE_ASSET_MAP: Record<string, NativeKey> = {
  sharp: 'praise_sharp',
  incredible: 'praise_incredible',
  brilliant: 'praise_brilliant',
  genius: 'praise_genius',
  unstoppable: 'praise_unstoppable',
  dominating: 'praise_dominating',
  outstanding: 'praise_outstanding',
  invincible: 'praise_invincible',
};

export function speakPraise(text: string, enabled: boolean): void {
  if (!enabled) return;
  const clean = text.replace(/!/g, '');
  const key = clean.toLowerCase().replace(/[^a-z]/g, '');
  const assetKey = PRAISE_ASSET_MAP[key];

  // Primary path: play real bundled studio-normalized WAV announcer clip (works 100% offline on iOS/Android/Web!)
  if (assetKey) {
    playNativeAsset(assetKey);
    return;
  }

  if (Platform.OS === 'web') {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'en-US';
      utter.pitch = 0.94;
      utter.rate = 0.98;
      utter.volume = 0.96;
      const voices = synth.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            /google us english|daniel|alex|david|guy|mark|natural|enhanced/i.test(v.name)
        ) ?? voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utter.voice = preferred;
      synth.speak(utter);
    } catch {
      // Ignore speech errors on restricted browsers
    }
    return;
  }

  try {
    Speech.stop();
    Speech.speak(clean, {
      language: 'en-US',
      pitch: 0.94,
      rate: 0.98,
    });
  } catch {
    // Graceful no-op
  }
}

export function computeBeatPercent(
  boardSize: number,
  elapsedSec: number,
  heartsRemaining: number
): string {
  // Baseline par time scales smoothly with board size (5x5 ~ 28s ... 10x10 ~ 210s)
  const parSec = Math.max(20, (boardSize - 3) * (boardSize - 2) * 3.8);
  const ratio = elapsedSec / parSec;
  let pct = 98.4 - Math.min(54, Math.max(0, (ratio - 0.35) * 32));
  if (heartsRemaining === 3) pct += 1.4;
  else if (heartsRemaining === 1) pct -= 3.2;
  pct = Math.max(38.5, Math.min(99.6, pct));
  return pct.toFixed(1);
}

export function analyzePaceInsight(
  foxTimestamps: readonly number[],
  totalSec: number
): string {
  if (foxTimestamps.length < 3) {
    return 'Clean, focused logic from start to finish!';
  }
  const mid = Math.floor(foxTimestamps.length / 2);
  const firstHalfTime = Math.max(1, foxTimestamps[mid - 1]);
  const secondHalfTime = Math.max(
    1,
    (foxTimestamps[foxTimestamps.length - 1] ?? totalSec) - foxTimestamps[mid - 1]
  );
  const firstRate = mid / firstHalfTime;
  const secondRate = (foxTimestamps.length - mid) / secondHalfTime;

  if (secondRate > firstRate * 1.28) {
    return 'You picked up the pace in the second half!';
  }
  if (firstRate > secondRate * 1.28) {
    return 'Blazing fast start with a careful endgame!';
  }
  return 'Smooth, steady zen rhythm all the way through!';
}


