import {
  Book,
  ReadingHistoryEntry,
  RecommendationResult,
  SimilarBookResult,
  TfidfTermWeight,
  UserPreferences,
} from '../types/book';
import { BOOKS_DATASET } from '../data/books';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'both', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few',
  'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here',
  'hers', 'herself', 'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into',
  'is', 'it', 'its', 'itself', 'just', 'let', 'like', 'may', 'me', 'more', 'most',
  'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only',
  'or', 'other', 'our', 'ours', 'out', 'over', 'own', 'same', 'she', 'should',
  'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'then',
  'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under',
  'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which',
  'while', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'new', 'way', 'set', 'uses', 'make', 'must', 'also', 'many', 'well', 'even',
  'after', 'before', 'between', 'across', 'amid', 'inside', 'along', 'without',
  'young', 'man', 'woman', 'story', 'novel', 'book', 'books', 'life', 'world',
  'year', 'years', 'century', 'time',
]);

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function tokenizeText(text: string): string[] {
  const cleaned = normalizeToken(text);
  if (!cleaned) return [];
  return cleaned
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !STOP_WORDS.has(tok) && !/^\d+$/.test(tok));
}

function buildBookFeatureTokens(book: Book): string[] {
  // Feature weighting mirrors sklearn weighted soup approach:
  // Genre (3x), Author tokens (2x), Title tokens (2x), Description tokens (1x)
  const genreTokens = tokenizeText(book.genre);
  const authorTokens = tokenizeText(book.author);
  const titleTokens = tokenizeText(book.title);
  const descTokens = tokenizeText(book.description);

  return [
    ...genreTokens,
    ...genreTokens,
    ...genreTokens,
    ...authorTokens,
    ...authorTokens,
    ...titleTokens,
    ...titleTokens,
    ...descTokens,
  ];
}

export type SparseVector = Map<string, number>;

interface TfidfModel {
  idf: Map<string, number>;
  vectors: Map<number, SparseVector>;
  vocabularySize: number;
  booksById: Map<number, Book>;
}

function l2Normalize(vec: SparseVector): SparseVector {
  let sumSq = 0;
  for (const val of vec.values()) {
    sumSq += val * val;
  }
  const norm = Math.sqrt(sumSq);
  if (norm === 0) return vec;
  const normalized: SparseVector = new Map();
  for (const [term, val] of vec.entries()) {
    normalized.set(term, val / norm);
  }
  return normalized;
}

function cosineSimilarity(a: SparseVector, b: SparseVector): number {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [term, weight] of small.entries()) {
    const other = large.get(term);
    if (other !== undefined) {
      dot += weight * other;
    }
  }
  return Math.max(0, Math.min(1, dot));
}

function findSharedTerms(a: SparseVector, b: SparseVector, limit = 4): string[] {
  const shared: Array<{ term: string; score: number }> = [];
  for (const [term, wA] of a.entries()) {
    const wB = b.get(term);
    if (wB !== undefined) {
      shared.push({ term, score: wA * wB });
    }
  }
  shared.sort((x, y) => y.score - x.score);
  return shared.slice(0, limit).map((s) => s.term);
}

// Build singleton TF-IDF model once for the catalog
function buildTfidfModel(books: Book[]): TfidfModel {
  const docCount = books.length;
  const docFreq = new Map<string, number>();
  const termCountsPerBook = new Map<number, Map<string, number>>();
  const booksById = new Map<number, Book>();

  for (const book of books) {
    booksById.set(book.id, book);
    const tokens = buildBookFeatureTokens(book);
    const counts = new Map<string, number>();
    for (const token of tokens) {
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
    termCountsPerBook.set(book.id, counts);
    for (const term of counts.keys()) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  // Smoothed IDF matching scikit-learn's TfidfVectorizer default
  const idf = new Map<string, number>();
  for (const [term, df] of docFreq.entries()) {
    idf.set(term, Math.log((1 + docCount) / (1 + df)) + 1);
  }

  // Sublinear TF-IDF with L2 normalization
  const vectors = new Map<number, SparseVector>();
  for (const book of books) {
    const counts = termCountsPerBook.get(book.id)!;
    const rawVec: SparseVector = new Map();
    for (const [term, tf] of counts.entries()) {
      const sublinearTf = 1 + Math.log(tf);
      const weight = sublinearTf * (idf.get(term) ?? 1);
      rawVec.set(term, weight);
    }
    vectors.set(book.id, l2Normalize(rawVec));
  }

  return {
    idf,
    vectors,
    vocabularySize: idf.size,
    booksById,
  };
}

export const TFIDF_MODEL = buildTfidfModel(BOOKS_DATASET);

export function getBookVector(bookId: number): SparseVector {
  return TFIDF_MODEL.vectors.get(bookId) ?? new Map();
}

export function getTopTfidfTerms(bookId: number, limit = 10): TfidfTermWeight[] {
  const vec = TFIDF_MODEL.vectors.get(bookId);
  if (!vec) return [];
  return Array.from(vec.entries())
    .map(([term, weight]) => ({ term, weight }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit);
}

export function computePairwiseSimilarity(bookAId: number, bookBId: number): {
  cosineScore: number;
  percentage: number;
  sharedKeywords: string[];
} {
  const vecA = getBookVector(bookAId);
  const vecB = getBookVector(bookBId);
  const score = cosineSimilarity(vecA, vecB);
  return {
    cosineScore: score,
    percentage: Math.round(score * 100),
    sharedKeywords: findSharedTerms(vecA, vecB, 6),
  };
}

export function getSimilarBooks(bookId: number, topN = 5): SimilarBookResult[] {
  const targetVec = TFIDF_MODEL.vectors.get(bookId);
  if (!targetVec) return [];

  const results: SimilarBookResult[] = [];
  for (const book of BOOKS_DATASET) {
    if (book.id === bookId) continue;
    const vec = TFIDF_MODEL.vectors.get(book.id)!;
    const score = cosineSimilarity(targetVec, vec);
    // Calibrate cosine similarity (which is naturally 0.05-0.65 on short texts)
    // to an intuitive human-readable percentage while strictly preserving rank order
    const calibrated = Math.min(98, Math.round((Math.pow(score, 0.72) * 100) + 12));
    results.push({
      book,
      cosineScore: score,
      similarityPercentage: score > 0.01 ? calibrated : 0,
      sharedKeywords: findSharedTerms(targetVec, vec, 4),
    });
  }

  results.sort((a, b) => b.cosineScore - a.cosineScore || b.book.rating - a.book.rating);
  return results.slice(0, topN);
}

function addWeightedVector(target: SparseVector, source: SparseVector, factor: number): void {
  for (const [term, w] of source.entries()) {
    target.set(term, (target.get(term) ?? 0) + w * factor);
  }
}

export function buildUserProfileVector(
  preferences: UserPreferences,
  history: ReadingHistoryEntry[]
): SparseVector {
  const profile: SparseVector = new Map();

  // 1. Favourite genres contribute strong preference terms
  for (const genre of preferences.favoriteGenres) {
    const tokens = tokenizeText(genre);
    for (const token of tokens) {
      const idfWeight = TFIDF_MODEL.idf.get(token) ?? 1.5;
      profile.set(token, (profile.get(token) ?? 0) + idfWeight * 2.2);
    }
  }

  // 2. Favourite authors contribute strong preference terms
  for (const author of preferences.favoriteAuthors) {
    const tokens = tokenizeText(author);
    for (const token of tokens) {
      const idfWeight = TFIDF_MODEL.idf.get(token) ?? 2.0;
      profile.set(token, (profile.get(token) ?? 0) + idfWeight * 1.9);
    }
  }

  // 3. Seed liked books explicitly chosen in preferences
  for (const seedId of preferences.seedBookIds) {
    const vec = TFIDF_MODEL.vectors.get(seedId);
    if (vec) addWeightedVector(profile, vec, 2.4);
  }

  // 4. Reading history feedback loop (Read & Currently Reading strengthen profile;
  //    low personal rating reduces influence)
  for (const entry of history) {
    if (preferences.seedBookIds.includes(entry.bookId)) continue;
    const vec = TFIDF_MODEL.vectors.get(entry.bookId);
    if (!vec) continue;

    if (entry.status === 'read') {
      const userRating = entry.userRating ?? 4.5;
      const weight =
        userRating >= 4.5
          ? 2.2
          : userRating >= 4
            ? 1.7
            : userRating >= 3
              ? 0.9
              : 0.25;
      addWeightedVector(profile, vec, weight);
    } else if (entry.status === 'reading') {
      addWeightedVector(profile, vec, 1.5);
    } else if (entry.status === 'want') {
      addWeightedVector(profile, vec, 0.85);
    }
  }

  // Fallback for cold-start users: softly blend top-rated diverse books
  if (profile.size === 0) {
    const starterIds = [1, 13, 25, 37, 59];
    for (const id of starterIds) {
      const vec = TFIDF_MODEL.vectors.get(id);
      if (vec) addWeightedVector(profile, vec, 1.0);
    }
  }

  return l2Normalize(profile);
}

export function getPersonalizedRecommendations(
  preferences: UserPreferences,
  history: ReadingHistoryEntry[],
  topN = 10,
  excludeReadAndReading = true
): RecommendationResult[] {
  const userVec = buildUserProfileVector(preferences, history);
  const readSet = new Set(
    history.filter((h) => h.status === 'read' || h.status === 'reading').map((h) => h.bookId)
  );
  const seedSet = new Set(preferences.seedBookIds);
  const favAuthorLower = preferences.favoriteAuthors.map((a) => a.toLowerCase());
  const likedAnchorBooks = BOOKS_DATASET.filter(
    (b) =>
      seedSet.has(b.id) ||
      history.some((h) => h.bookId === b.id && (h.status === 'read' || h.status === 'reading') && (h.userRating ?? 4) >= 4)
  );

  const candidates = BOOKS_DATASET.filter((book) => {
    if (excludeReadAndReading && readSet.has(book.id)) return false;
    if (seedSet.has(book.id)) return false;
    if (book.rating < preferences.minRating || book.rating > preferences.maxRating) return false;
    if (
      preferences.preferredLanguage !== 'All' &&
      book.language.toLowerCase() !== preferences.preferredLanguage.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  // If language/rating filters are overly strict, fall back gracefully to unfiltered unread pool
  const pool =
    candidates.length >= 5
      ? candidates
      : BOOKS_DATASET.filter((book) => !readSet.has(book.id) && !seedSet.has(book.id));

  const scored: RecommendationResult[] = pool.map((book) => {
    const vec = TFIDF_MODEL.vectors.get(book.id)!;
    const cosineScore = cosineSimilarity(userVec, vec);
    const sharedKeywords = findSharedTerms(userVec, vec, 4);

    let boost = 0;
    const reasons: string[] = [];

    if (preferences.favoriteGenres.includes(book.genre)) {
      boost += 0.14;
      reasons.push(`Matches your favourite genre, ${book.genre}`);
    }

    if (
      favAuthorLower.some(
        (fav) => fav.trim().length > 1 && book.author.toLowerCase().includes(fav.trim())
      )
    ) {
      boost += 0.18;
      reasons.push(`Written by ${book.author}, a favourite author`);
    }

    // Find closest anchor book from reading history / seeds
    let bestAnchor: { title: string; sim: number } | null = null;
    for (const anchor of likedAnchorBooks) {
      if (anchor.id === book.id) continue;
      const anchorVec = TFIDF_MODEL.vectors.get(anchor.id);
      if (!anchorVec) continue;
      const sim = cosineSimilarity(vec, anchorVec);
      if (!bestAnchor || sim > bestAnchor.sim) {
        bestAnchor = { title: anchor.title, sim };
      }
    }

    if (bestAnchor && bestAnchor.sim >= 0.11) {
      reasons.push(`Similar themes to ${bestAnchor.title}`);
    }

    // Subtle quality boost from community rating
    const ratingBoost = Math.max(0, (book.rating - 3.8) * 0.06);
    boost += ratingBoost;

    if (book.rating >= 4.5 && reasons.length < 2) {
      reasons.push(`Highly rated at ${book.rating.toFixed(1)} stars`);
    }

    if (reasons.length === 0) {
      reasons.push(
        sharedKeywords.length > 0
          ? `Shared themes: ${sharedKeywords.slice(0, 3).join(', ')}`
          : `Strong topical alignment in ${book.genre}`
      );
    }

    const rawCombined = Math.pow(Math.min(1, cosineScore * 1.45), 0.62) * 0.78 + boost;
    const matchPercentage = Math.max(52, Math.min(98, Math.round(rawCombined * 100)));

    return {
      book,
      matchPercentage,
      cosineScore,
      preferenceBoost: boost,
      reasons: reasons.slice(0, 2),
      sharedKeywords,
    };
  });

  scored.sort(
    (a, b) =>
      b.matchPercentage - a.matchPercentage ||
      b.cosineScore - a.cosineScore ||
      b.book.rating - a.book.rating
  );

  return scored.slice(0, topN);
}

export function getBookMatchScore(
  book: Book,
  preferences: UserPreferences,
  history: ReadingHistoryEntry[]
): number {
  const userVec = buildUserProfileVector(preferences, history);
  const vec = TFIDF_MODEL.vectors.get(book.id);
  if (!vec) return 60;
  const cosineScore = cosineSimilarity(userVec, vec);
  let boost = 0;
  if (preferences.favoriteGenres.includes(book.genre)) boost += 0.14;
  if (
    preferences.favoriteAuthors.some(
      (a) => a.trim().length > 1 && book.author.toLowerCase().includes(a.trim().toLowerCase())
    )
  ) {
    boost += 0.18;
  }
  boost += Math.max(0, (book.rating - 3.8) * 0.06);
  const rawCombined = Math.pow(Math.min(1, cosineScore * 1.45), 0.62) * 0.78 + boost;
  return Math.max(48, Math.min(98, Math.round(rawCombined * 100)));
}
