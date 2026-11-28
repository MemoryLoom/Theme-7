/**
 * Central wedding configuration.
 * Every name, date, place, image, model and audio path used by the site lives here.
 * Values in [BRACKETS] are placeholders — replace them with the real details.
 */
export const weddingData = {
  couple: {
    bride: { name: '[BRIDE NAME]', photo: null as string | null, description: '' },
    groom: { name: '[GROOM NAME]', photo: null as string | null, description: '' },
    tagline: 'Together Forever',
  },
  intro: {
    headline: 'Two Hearts, One Beautiful Journey',
    cta: 'Enter Wedding Experience',
  },
  invitation: {
    heading: 'With the Blessings of Our Families',
    message:
      'With immense joy and the blessings of our families, we invite you to celebrate the beginning of our beautiful journey together.',
    brideParents: '[BRIDE’S PARENTS]',
    groomParents: '[GROOM’S PARENTS]',
  },
  event: {
    /** ISO date-time with timezone offset, e.g. '2027-01-24T09:30:00+05:30'. Null until confirmed. */
    dateTime: null as string | null,
    displayDate: '[WEDDING DATE]',
    displayTime: '[MUHURTHAM TIME]',
    venue: '[VENUE NAME]',
    address: '[VENUE ADDRESS]',
    mapsUrl: null as string | null,
  },
  /** Asset slots for later phases. Null = not supplied yet; the procedural scene is used instead. */
  assets: {
    audio: null as string | null,
    models: {
      entrance: null as string | null,
      nilavilakku: null as string | null,
      deepasthambham: null as string | null,
      weddingStage: null as string | null,
    },
    splats: { courtyard: null as string | null },
  },
} as const;

export type WeddingData = typeof weddingData;
