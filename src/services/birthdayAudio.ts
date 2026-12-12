// Procedural zero-asset Web Audio chime for 01/07 Birthday Mode.
// Strictly user-gesture gated and muted by default.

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

export function unlockBirthdayAudio(): void {
  void getReadyAudioContext();
}

export function playTaperExtinguishChime(taperIndex: number): void {
  const freq =
    WISH_CHORD_FREQS[
      Math.max(0, Math.min(WISH_CHORD_FREQS.length - 1, taperIndex))
    ];
  void playEditorialNote(freq, 0, 1.4, 0.26);
}

export function playWishChord(): void {
  WISH_CHORD_FREQS.forEach((freq, idx) => {
    void playEditorialNote(freq, idx * 0.085, 1.9, 0.18);
  });
}
