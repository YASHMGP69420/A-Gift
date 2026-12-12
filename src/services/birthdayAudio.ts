// Procedural zero-asset Web Audio chime for 01/07 Birthday Mode.
// Strictly user-gesture gated and muted by default.

const WISH_CHORD_FREQS = [293.66, 369.99, 440.0, 554.37, 659.25] as const;

let sharedAudioCtx: AudioContext | null = null;

function getOrCreateAudioContext(): AudioContext | null {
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
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playEditorialNote(freq: number, delaySec = 0, durationSec = 1.5): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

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

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec);
    overtone.stop(now + durationSec);
  } catch {
    // Ignore audio scheduling errors in restricted environments
  }
}

export function unlockBirthdayAudio(): void {
  getOrCreateAudioContext();
}

export function playTaperExtinguishChime(taperIndex: number): void {
  const freq =
    WISH_CHORD_FREQS[
      Math.max(0, Math.min(WISH_CHORD_FREQS.length - 1, taperIndex))
    ];
  playEditorialNote(freq, 0, 1.35);
}

export function playWishChord(): void {
  WISH_CHORD_FREQS.forEach((freq, idx) => {
    playEditorialNote(freq, idx * 0.085, 1.85);
  });
}
