export type EvaluationMode = 'shop' | 'home';

export type Concentration =
  | 'EDT'
  | 'EDP'
  | 'Parfum'
  | 'Extrait'
  | 'Cologne'
  | 'Aftershave'
  | 'Oil'
  | 'Other';

export interface Perceptions {
  sweetness?: number; // 0 - 100, undefined represents "Unrated"
  freshness?: number; // 0 - 100, undefined represents "Unrated"
  warmth?: number;    // 0 - 100, undefined represents "Unrated"
  intensity?: number; // 0 - 100, undefined represents "Unrated"
}

export interface HomeCheckpoint {
  id: string;
  timeLabel: string; // e.g. "Opening (0m)", "Heart (30m)", "Drydown (3h)"
  notes: string;
  timestamp?: string;
}

export interface EvaluationTest {
  id: string;
  fragranceId: string;
  fragranceName: string;
  brand?: string;
  concentration?: Concentration;
  mode: EvaluationMode;
  testNumber: number;
  date: string;       // e.g. "Today", "Yesterday", "Oct 18, 2024"
  timeString: string; // e.g. "2:15 PM"
  photoUrl?: string;
  tags: string[];
  perceptions: Perceptions;
  personalRating?: number; // 1-5, undefined represents "Unrated"
  review?: string;
  setting?: string; // Optional relaxed home setting/mood e.g. "Lounging", "Post-shower"
  longevityNotes?: string; // Optional wear/longevity note e.g. "Soft skin scent", "Moderate trail"
  checkpoints?: HomeCheckpoint[];
  isDraft?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Fragrance {
  id: string;
  name: string;
  brand?: string;
  concentration?: Concentration;
  photoUrl?: string;
  categoryIds: string[];
  testIds: string[];
  latestImpression?: string;
  createdAt?: string;
}

export interface ScentCategory {
  id: string;
  name: string;
  description?: string;
  fragranceIds: string[];
  createdAt?: string;
}

export interface CustomTag {
  name: string;
  createdAt: string;
}

export type ScreenTab = 'journal' | 'evaluate' | 'fragrances' | 'compare_data';
