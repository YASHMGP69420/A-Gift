/**
 * Fill in `date` (and `time` if known) to show the sky from the night she was born.
 * While `date` is null the section shows tonight's sky and says it is a preview.
 */
export const BIRTH_SKY = {
  /** 'YYYY-MM-DD' */
  date: null as string | null,
  /** 'HH:MM', 24-hour local time. null means midnight at the start of `date`. */
  time: null as string | null,
  city: 'Bhubaneswar',
  latitude: 20.2961,
  longitude: 85.8245,
  utcOffset: '+05:30',
};
