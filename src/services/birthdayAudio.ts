// Procedural zero-asset Web Audio engine for 01/07 Birthday Mode.
// Strictly user-gesture gated: soft ambient synth pads + cracker/confetti SFX.

const WISH_CHORD_FREQS = [329.63, 415.3, 493.88, 622.25, 739.99] as const;

// Warm dreamy editorial progression: Emaj7 -> C#m9 -> Amaj9 -> B6
const PAD_CHORDS: ReadonlyArray<ReadonlyArray<number>> = [
  [164.81, 207.65, 246.94, 311.13], // Emaj7
  [138.59, 207.65, 246.94, 329.63], // C#m9 (open voicing)
  [110.0, 164.81, 207.65, 246.94],  // Amaj9
  [123.47, 185.0, 207.65, 311.13],  // B6
];

const PAD_CHORD_MS = 5200;
const PAD_FADE_SEC = 1.6;
const PAD_TARGET_GAIN = 0.06;

type MuteListener = (muted: boolean) => void;

let sharedAudioCtx: AudioContext | null = null;
let isMuted = false;
const muteListeners = new Set<MuteListener>();

let padMasterGain: GainNode | null = null;
let padTimerId: number | null = null;
let padChordIndex = 0;
let padRunning = false;
let gestureHookAttached = false;
let activePadStops: Array<() => void> = [];

function notifyMuteListeners(): void {
  muteListeners.forEach((listener) => listener(isMuted));
}

export function isBirthdayAudioMuted(): boolean {
  return isMuted;
}

export function subscribeBirthdayAudio(listener: MuteListener): () => void {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

export function setBirthdayAudioMuted(nextMuted: boolean): void {
  isMuted = nextMuted;
  notifyMuteListeners();

  if (padMasterGain && sharedAudioCtx) {
    try {
      const now = sharedAudioCtx.currentTime;
      padMasterGain.gain.cancelScheduledValues(now);
      padMasterGain.gain.setValueAtTime(padMasterGain.gain.value, now);
      padMasterGain.gain.linearRampToValueAtTime(
        nextMuted ? 0.0001 : PAD_TARGET_GAIN,
        now + 0.35,
      );
    } catch {
      // Ignore gain ramp failures in restricted environments
    }
  }

  if (!nextMuted && padRunning) {
    void ensurePadsPlaying();
  }
}

export function toggleBirthdayAudioMute(): boolean {
  const next = !isMuted;
  setBirthdayAudioMuted(next);
  return next;
}

async function getReadyAudioContext(allowCreate = true): Promise<AudioContext | null> {
  if (typeof window === 'undefined') {
    return null;
  }
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) {
    return null;
  }
  try {
    if (!sharedAudioCtx) {
      if (!allowCreate) return null;
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      await sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function detachGestureHook(): void {
  if (!gestureHookAttached || typeof window === 'undefined') return;
  gestureHookAttached = false;
  window.removeEventListener('pointerdown', onFirstGesture);
  window.removeEventListener('keydown', onFirstGesture);
}

function onFirstGesture(): void {
  detachGestureHook();
  if (padRunning && !isMuted) {
    void ensurePadsPlaying();
  }
}

function attachGestureHook(): void {
  if (gestureHookAttached || typeof window === 'undefined') return;
  gestureHookAttached = true;
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true });
}

function schedulePadChord(ctx: AudioContext, master: GainNode, freqs: ReadonlyArray<number>): void {
  const now = ctx.currentTime;
  const holdSec = PAD_CHORD_MS / 1000 + PAD_FADE_SEC;
  const stopHandles: Array<() => void> = [];

  freqs.forEach((freq, idx) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620 + idx * 55, now);
    filter.Q.setValueAtTime(0.7, now);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.24 / freqs.length, now + PAD_FADE_SEC);
    voiceGain.gain.setValueAtTime(0.24 / freqs.length, now + holdSec - PAD_FADE_SEC);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + holdSec + 0.15);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, now);
    oscA.detune.setValueAtTime(-5, now);

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(freq, now);
    oscB.detune.setValueAtTime(5, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.32, now);

    oscA.connect(filter);
    oscB.connect(subGain);
    subGain.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(master);

    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + holdSec + 0.25);
    oscB.stop(now + holdSec + 0.25);

    stopHandles.push(() => {
      try {
        oscA.stop();
        oscB.stop();
      } catch {
        // Already stopped
      }
    });
  });

  activePadStops = [...activePadStops.slice(-8), ...stopHandles];
}

async function ensurePadsPlaying(): Promise<void> {
  if (!padRunning || isMuted) return;
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') {
    attachGestureHook();
    return;
  }

  if (!padMasterGain) {
    padMasterGain = ctx.createGain();
    padMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    padMasterGain.connect(ctx.destination);
  }

  const now = ctx.currentTime;
  padMasterGain.gain.cancelScheduledValues(now);
  padMasterGain.gain.setValueAtTime(Math.max(0.0001, padMasterGain.gain.value), now);
  padMasterGain.gain.linearRampToValueAtTime(PAD_TARGET_GAIN, now + 1.8);

  if (padTimerId === null) {
    const triggerNext = () => {
      if (!padRunning || isMuted || !padMasterGain || !sharedAudioCtx) return;
      const chord = PAD_CHORDS[padChordIndex % PAD_CHORDS.length]!;
      padChordIndex += 1;
      schedulePadChord(sharedAudioCtx, padMasterGain, chord);
    };
    triggerNext();
    padTimerId = window.setInterval(triggerNext, PAD_CHORD_MS);
  }
}

export function startBirthdayPads(): void {
  padRunning = true;
  if (!isMuted) {
    void ensurePadsPlaying();
  }
}

export function stopBirthdayPads(): void {
  padRunning = false;
  detachGestureHook();
  if (padTimerId !== null && typeof window !== 'undefined') {
    window.clearInterval(padTimerId);
    padTimerId = null;
  }
  if (padMasterGain && sharedAudioCtx) {
    try {
      const now = sharedAudioCtx.currentTime;
      padMasterGain.gain.cancelScheduledValues(now);
      padMasterGain.gain.setValueAtTime(Math.max(0.0001, padMasterGain.gain.value), now);
      padMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    } catch {
      // Ignore
    }
  }
  const stops = activePadStops;
  activePadStops = [];
  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      stops.forEach((stop) => stop());
    }, 550);
  }
}

async function playEditorialNote(
  freq: number,
  delaySec = 0,
  durationSec = 1.6,
  peakGain = 0.24,
): Promise<void> {
  if (isMuted) return;
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.35, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  } catch {
    // Ignore audio scheduling errors in restricted environments
  }
}

function scheduleNoiseBurst(
  ctx: AudioContext,
  offsetSec: number,
  durationSec: number,
  centerFreq: number,
  q: number,
  gainPeak: number,
  decaySec: number,
): void {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * decaySec));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(centerFreq, ctx.currentTime + offsetSec);
  bandpass.Q.setValueAtTime(q, ctx.currentTime + offsetSec);
  const gain = ctx.createGain();
  const start = ctx.currentTime + offsetSec;
  gain.gain.setValueAtTime(gainPeak, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
  noise.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ctx.destination);
  noise.start(start);
}

export function unlockBirthdayAudio(): void {
  void getReadyAudioContext();
}

export function playTaperExtinguishChime(taperIndex: number): void {
  if (isMuted) return;
  const freq =
    WISH_CHORD_FREQS[
      Math.max(0, Math.min(WISH_CHORD_FREQS.length - 1, taperIndex))
    ];
  void playEditorialNote(freq, 0, 1.4, 0.24);
}

export function playWishChord(): void {
  if (isMuted) return;
  WISH_CHORD_FREQS.forEach((freq, idx) => {
    void playEditorialNote(freq, idx * 0.085, 1.9, 0.16);
  });
}

export async function playConfettiPopSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(240, now);
    popOsc.frequency.exponentialRampToValueAtTime(64, now + 0.11);
    popGain.gain.setValueAtTime(0.24, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.14);

    // Crisp confetti paper flutter + sparkle
    scheduleNoiseBurst(ctx, 0.01, 0.18, 2200, 0.9, 0.2, 0.045);
    scheduleNoiseBurst(ctx, 0.08, 0.14, 3400, 1.2, 0.11, 0.04);
    void playEditorialNote(739.99, 0.04, 0.8, 0.11);
    void playEditorialNote(987.77, 0.11, 0.95, 0.09);
  } catch {
    // Ignore
  }
}

export async function playCrackerBurstSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
    // Initial party cracker thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(170, now);
    thump.frequency.exponentialRampToValueAtTime(46, now + 0.15);
    thumpGain.gain.setValueAtTime(0.32, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.18);

    // Staggered cracker crackle bursts
    scheduleNoiseBurst(ctx, 0, 0.22, 1650, 0.8, 0.28, 0.05);
    scheduleNoiseBurst(ctx, 0.06, 0.14, 2900, 1.3, 0.18, 0.03);
    scheduleNoiseBurst(ctx, 0.13, 0.12, 3600, 1.5, 0.14, 0.028);
    scheduleNoiseBurst(ctx, 0.21, 0.12, 2400, 1.2, 0.12, 0.032);

    playWishChord();
  } catch {
    // Ignore
  }
}

export async function playSlingConfettiSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
    const whoosh = ctx.createOscillator();
    const whooshGain = ctx.createGain();
    whoosh.type = 'sine';
    whoosh.frequency.setValueAtTime(180, now);
    whoosh.frequency.exponentialRampToValueAtTime(640, now + 0.14);
    whooshGain.gain.setValueAtTime(0.16, now);
    whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    whoosh.connect(whooshGain);
    whooshGain.connect(ctx.destination);
    whoosh.start(now);
    whoosh.stop(now + 0.17);

    scheduleNoiseBurst(ctx, 0.03, 0.18, 2500, 1.0, 0.18, 0.045);
    void playEditorialNote(622.25, 0.05, 0.75, 0.12);
    void playEditorialNote(739.99, 0.11, 0.9, 0.11);
  } catch {
    // Ignore
  }
}

export async function playConfettiBurstSound(): Promise<void> {
  await playCrackerBurstSound();
}
