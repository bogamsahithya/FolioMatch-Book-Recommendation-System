export type ReadingStatus = 'read' | 'reading' | 'want';

export type NavPage =
  | 'dashboard'
  | 'discover'
  | 'preferences'
  | 'recommended'
  | 'history'
  | 'about';

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  rating: number;
  language: string;
  year: number;
  pages: number;
  coverImageUrl?: string;
}

export interface ReadingHistoryEntry {
  bookId: number;
  status: ReadingStatus;
  userRating?: number;
  updatedAt: string;
}

export interface UserPreferences {
  favoriteGenres: string[];
  favoriteAuthors: string[];
  preferredLanguage: string; // 'All' or specific language
  minRating: number;
  maxRating: number;
  seedBookIds: number[];
}

export interface RecommendationResult {
  book: Book;
  matchPercentage: number;
  cosineScore: number;
  preferenceBoost: number;
  reasons: string[];
  sharedKeywords: string[];
}

export interface SimilarBookResult {
  book: Book;
  similarityPercentage: number;
  cosineScore: number;
  sharedKeywords: string[];
}

export interface TfidfTermWeight {
  term: string;
  weight: number;
}
