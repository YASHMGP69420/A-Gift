// Procedural zero-asset Web Audio SFX for 01/07 Birthday Mode.
// Strictly user-gesture gated.

const WISH_CHORD_FREQS = [329.63, 415.3, 493.88, 622.25, 739.99] as const;

let sharedAudioCtx: AudioContext | null = null;

async function getReadyAudioContext(): Promise<AudioContext | null> {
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

async function playEditorialNote(
  freq: number,
  delaySec = 0,
  durationSec = 1.6,
  peakGain = 0.24,
): Promise<void> {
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
  const freq =
    WISH_CHORD_FREQS[
      Math.max(0, Math.min(WISH_CHORD_FREQS.length - 1, taperIndex))
    ];
  void playEditorialNote(freq, 0, 1.4, 0.24);
}

export function playWishChord(): void {
  WISH_CHORD_FREQS.forEach((freq, idx) => {
    void playEditorialNote(freq, idx * 0.085, 1.9, 0.16);
  });
}

export async function playConfettiPopSound(): Promise<void> {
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
  const ctx = await getReadyAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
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
