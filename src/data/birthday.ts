import type { BirthdayData } from './types';

/**
 * Pure 01/07 Birthday Edition editorial copy & memory notes.
 * Swap any field below to personalize Sipra Mohanty's 01/07 edition.
 * Keep this module free of runtime library or JSX imports so HeroStage
 * stays lightweight in Regular Mode.
 */
export const BIRTHDAY_DATA: BirthdayData = {
  // Swap: header & HeroStage celebratory badge text
  editionBadge: '01/07 EDITION',

  // Swap: celebratory subtitle displayed under "Happy Birthday, Sipra Mohanty!"
  heroSubtitle:
    '01/07 Edition — A year of quiet poise, luminous frames, and chapters written in your own light.',

  // Swap: BirthdayTribute section eyebrow & editorial headline
  tributeEyebrow: '01 / 07 · EDITORIAL DEDICATION',
  tributeTitle: 'In Her Own Light',

  // Swap: concise editorial dedication sentence integrated above the twilight sky horizon
  essayParagraphs: [
    'Four lanterns you can always open again—a little grace for the quiet days, joy for the good ones, courage for what’s next, and light to carry with you.',
  ],

  // Swap: 4 personal birthday keepsake wishes for the interactive twilight sky lanterns
  memoryNotes: [
    {
      id: 'note-01',
      index: '01',
      author: 'Grace',
      role: 'For the Quiet Days',
      note: 'Not every day has to be fast or loud. Give yourself permission to slow down, leave things unfinished for tomorrow, and be as patient with yourself as you are with everyone else.',
      dateLabel: '01 / 07 · LANTERN 01',
      portraitUrl: '/images/originals/sip4.webp',
      portraitAlt: 'Sipra Mohanty in a warm champagne-gold tissue saree',
    },
    {
      id: 'note-02',
      index: '02',
      author: 'Joy',
      role: 'For the Good Ones',
      note: 'When a day feels light, let yourself actually stay in it. Laugh a little louder, save the small moments, and don’t wait for a big occasion to celebrate something good.',
      dateLabel: '01 / 07 · LANTERN 02',
      portraitUrl: '/images/originals/sip28.webp',
      portraitAlt: 'Sipra Mohanty smiling in soft golden-hour mist',
      portraitObjectPosition: '50% 42%',
    },
    {
      id: 'note-03',
      index: '03',
      author: 'Courage',
      role: 'For What’s Next',
      note: 'You don’t need the whole map before taking the next step. Trust what you’ve already figured out, try even when you’re unsure, and remember you’ve handled hard days before.',
      dateLabel: '01 / 07 · LANTERN 03',
      portraitUrl: '/images/originals/sip27.webp',
      portraitAlt: 'Sipra Mohanty framed against a dusk pastel horizon',
      portraitObjectPosition: '50% 56%',
    },
    {
      id: 'note-04',
      index: '04',
      author: 'Light',
      role: 'To Carry With You',
      note: 'Even after the darkest stretch, the light always finds its way back. This year is going to be a superb one, Sipra—everything that feels uncertain right now will fall into place soon, the right things will find you, and everything is going to be more than okay. Carry that light forward; the best days are already on their way.',
      dateLabel: '01 / 07 · LANTERN 04',
      portraitUrl: '/images/originals/sip18.webp',
      portraitAlt: 'Sipra Mohanty in an evening fairy-light study',
      portraitObjectPosition: '50% 40%',
    },
  ],

  // Swap: Interactive candle wish reveal copy (used in CandleSurprise)
  wishEyebrow: '01/07 · MAKE A BIRTHDAY WISH',
  wishTitle: 'Just Keep Being You, Sipra',
  wishMessage:
    'Happy 01/07, Sipra. Wishing you a future that feels genuinely yours—kind years ahead, good people, and the freedom to grow at your own pace. Never shrink yourself to fit anywhere; whatever changes around you, just keep being yourself—unhurried, honest, and unmistakably you. It’s more than enough, and everything good will find its way to you.',
  relightLabel: 'Light It Again',
  candleBlessings: [
    {
      index: '01',
      label: 'Warmth',
      message:
        'May every room you walk into feel softer, kinder, and brighter just because you are in it.',
    },
    {
      index: '02',
      label: 'Courage',
      message:
        'May you never doubt how capable you are—every big dream you chase is yours to claim.',
    },
    {
      index: '03',
      label: 'Joy',
      message:
        'May your year ahead be filled with late-night laughs, unhurried mornings, and quiet peace.',
    },
    {
      index: '04',
      label: 'Love',
      message:
        'May you always feel deeply celebrated, protected, and surrounded by people who truly see you.',
    },
  ],
};
