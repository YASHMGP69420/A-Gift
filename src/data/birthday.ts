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
    'Four lanterns rising for the quiet radiance you carry into every room—poise without hurry, laughter after dusk, courage for every horizon, and warmth that stays long after the evening fades.',
  ],

  // Swap: 4 personal birthday keepsake wishes for the interactive twilight sky lanterns
  memoryNotes: [
    {
      id: 'note-01',
      index: '01',
      author: 'Grace',
      role: 'Poise in Stillness',
      note: 'Happy 01/07, Sipra. You move through busy days and quiet corners alike with an unhurried poise that makes everything around you feel softer, calmer, and effortlessly composed.',
      dateLabel: '01 / 07 · LANTERN 01',
      portraitUrl: '/images/originals/sip4.webp',
      portraitAlt: 'Sipra Mohanty in a warm champagne-gold tissue saree',
    },
    {
      id: 'note-02',
      index: '02',
      author: 'Joy',
      role: 'Laughter After Dusk',
      note: 'May this year hold more unscripted smiles, warm fairy lights after sunset, and the kind of wholehearted laughter that lingers long after the night winds down.',
      dateLabel: '01 / 07 · LANTERN 02',
      portraitUrl: '/images/originals/sip28.webp',
      portraitAlt: 'Sipra Mohanty smiling in soft golden-hour mist',
      portraitObjectPosition: '50% 42%',
    },
    {
      id: 'note-03',
      index: '03',
      author: 'Courage',
      role: 'Every Bold Horizon',
      note: 'Here is to trusting your own compass—taking on bigger dreams, stepping toward distant horizons with quiet certainty, and never doubting how brightly you belong there.',
      dateLabel: '01 / 07 · LANTERN 03',
      portraitUrl: '/images/originals/sip27.webp',
      portraitAlt: 'Sipra Mohanty framed against a dusk pastel horizon',
      portraitObjectPosition: '50% 56%',
    },
    {
      id: 'note-04',
      index: '04',
      author: 'Light',
      role: 'Warmth You Carry',
      note: 'Thank you for being the warmth people remember after the lights dim—generous, grounded, and unmistakably your own. Wishing you a luminous 01/07 and an unforgettable year ahead.',
      dateLabel: '01 / 07 · LANTERN 04',
      portraitUrl: '/images/originals/sip18.webp',
      portraitAlt: 'Sipra Mohanty in an evening fairy-light study',
      portraitObjectPosition: '50% 40%',
    },
  ],

  // Swap: Interactive candle wish reveal copy (used in CandleSurprise)
  wishEyebrow: '01/07 · MAKE A BIRTHDAY WISH',
  wishTitle: 'Every Good Thing for You, Sipra',
  wishMessage:
    'Happy 01/07, Sipra. May this year bring you gentle mornings, fearless builds, warm laughter that lingers past midnight, and every happiness you so effortlessly give to everyone around you.',
  relightLabel: 'Relight Candle',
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
