import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  isBirthdayAudioMuted,
  subscribeBirthdayAudio,
  toggleBirthdayAudioMute,
} from '../../services/birthdayAudio';

/**
 * Subtle floating Sound On/Off pill for 01/07 Birthday Mode.
 * Controls ambient synth pads + cracker/confetti SFX.
 */
export function BirthdayAudioPill() {
  const [muted, setMuted] = useState<boolean>(() => isBirthdayAudioMuted());

  useEffect(() => {
    return subscribeBirthdayAudio(setMuted);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setMuted(toggleBirthdayAudioMute())}
      aria-pressed={!muted}
      aria-label={muted ? 'Unmute birthday music and sounds' : 'Mute birthday music and sounds'}
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+1.15rem)] right-3 z-30 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[500px] border border-white/15 bg-black/55 px-3 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#eceae4] backdrop-blur-md transition-colors hover:border-accent-soft hover:text-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:right-6 md:bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] md:right-8"
    >
      {muted ? (
        <VolumeX className="h-4 w-4 text-[#c6c6c6]" aria-hidden="true" />
      ) : (
        <Volume2 className="h-4 w-4 text-accent-soft" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound On'}</span>
    </button>
  );
}
