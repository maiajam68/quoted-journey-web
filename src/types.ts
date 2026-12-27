/** What someone can ask for on the opening screen. */
export type NeedId = 'calm' | 'courage' | 'kindness' | 'perspective' | 'hope';

/** A tab on the quote screen: one of the needs, or the person's own words. */
export type ListId = NeedId | 'own';

/** The words, then who said them. Affirmations have no author. */
export type Quote = readonly [text: string, author?: string];

export interface Need {
  readonly name: string;
  readonly when: string;
}

export interface Photo {
  readonly name: string;
  /** Which words read best on it: white ("light") or dark. */
  readonly ink: 'light' | 'dark';
  /** What to keep in view on a narrow phone, in percent from the left. */
  readonly x: number;
  /** Needs a stronger veil behind the words. */
  readonly busy?: boolean;
}

/** A line someone kept, with whatever they wrote about it. */
export interface KeptMoment {
  text: string;
  by: string;
  need: ListId;
  at: number;
  note: string;
}

/** Everything the app remembers on this device. */
export interface SavedState {
  need: ListId | null;
  /** The day (YYYY-MM-DD) they last answered "What do you need right now?" */
  day: string;
  photo: string;
  kept: KeptMoment[];
  own: Quote[];
}
