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

  // Swap: 3-paragraph magazine dedication essay
  essayParagraphs: [
    'Every frame Sipra steps into carries the same unhurried certainty—a balance of architectural stillness and warmth that cannot be staged. Across early-morning call sheets, late-night edits, and quiet studio corners, she turns fleeting light into something enduring.',
    'This 01/07 edition marks another year of choosing depth over noise: thoughtful collaborations, deliberate craft, and the rare generosity of making everyone on set feel seen and unhurried.',
    'Here is to the year ahead—unscripted mornings, bolder silhouettes, and rooms that brighten the moment you walk in.',
  ],

  // Swap: 4 minimalist frosted tribute / memory notes
  memoryNotes: [
    {
      id: 'note-01',
      index: '01',
      author: 'Aarav Sen',
      role: 'Editorial Director',
      note: 'Still thinking about the golden-hour wrap where one glance toward the lens changed the entire cover story.',
      dateLabel: 'ARCHIVE · 01',
    },
    {
      id: 'note-02',
      index: '02',
      author: 'Meera Kapoor',
      role: 'Fashion Stylist',
      note: 'You wear every silhouette like it was tailored for your stride—effortless, grounded, and unmistakably yours.',
      dateLabel: 'ARCHIVE · 02',
    },
    {
      id: 'note-03',
      index: '03',
      author: 'Rohan Verma',
      role: 'Director of Photography',
      note: 'Happy 01/07, Sipra. May the coming year bring frames as luminous and fearless as the energy you bring on set.',
      dateLabel: 'ARCHIVE · 03',
    },
    {
      id: 'note-04',
      index: '04',
      author: 'Studio Notes',
      role: 'Creative Circle',
      note: 'To grace under deadline, warm laughter between takes, and a new chapter filled with wonder.',
      dateLabel: '01 / 07',
    },
  ],

  // Swap: Interactive candle wish reveal copy (used in CandleSurprise)
  wishEyebrow: '01/07 · MAKE A WISH',
  wishTitle: 'A Wish for the Year Ahead',
  wishMessage:
    'May every room you enter hold warmth, every creative risk open new horizons, and every 01/07 find you surrounded by the people who celebrate you most.',
  relightLabel: 'Relight Candle',
};
