import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  Book,
  NavPage,
  ReadingHistoryEntry,
  ReadingStatus,
  UserPreferences,
} from '../types/book';
import { BOOKS_DATASET } from '../data/books';
import { getPersonalizedRecommendations } from '../ml/recommendationEngine';
import { BookCard } from '../components/BookCard';

interface RecommendedBooksProps {
  preferences: UserPreferences;
  history: ReadingHistoryEntry[];
  onNavigate: (page: NavPage) => void;
  onSelectBook: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
}

export function RecommendedBooks({
  preferences,
  history,
  onNavigate,
  onSelectBook,
  onSetStatus,
}: RecommendedBooksProps) {
  const [count, setCount] = useState<number>(10);
  const [excludeRead, setExcludeRead] = useState<boolean>(true);

  const historyMap = useMemo(() => {
    const map = new Map<number, ReadingHistoryEntry>();
    for (const entry of history) map.set(entry.bookId, entry);
    return map;
  }, [history]);

  const recommendations = useMemo(
    () => getPersonalizedRecommendations(preferences, history, count, excludeRead),
    [preferences, history, count, excludeRead]
  );

  const seedTitles = useMemo(
    () =>
      preferences.seedBookIds
        .map((id) => BOOKS_DATASET.find((b) => b.id === id)?.title)
        .filter((t): t is string => Boolean(t)),
    [preferences.seedBookIds]
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#111827]">
            Recommended Books
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            Ranked using your TF-IDF profile vector and Cosine Similarity across the catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('preferences')}
          className="inline-flex items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-[#111827] whitespace-nowrap shrink-0 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Refine Preferences
        </button>
      </header>

      {/* Active Profile Summary & Controls */}
      <section className="rounded-lg border border-neutral-200 bg-white p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 text-sm text-[#374151]">
            <p>
              <span className="font-medium text-[#111827]">Genres:</span>{' '}
              {preferences.favoriteGenres.length > 0
                ? preferences.favoriteGenres.join(' · ')
                : 'All genres (balanced starter profile)'}
            </p>
            <p>
              <span className="font-medium text-[#111827]">Signals:</span>{' '}
              <span className="font-mono text-xs tabular-nums">
                {preferences.favoriteAuthors.length} authors
              </span>
              <span className="mx-1.5 text-neutral-300" aria-hidden="true">·</span>
              <span className="font-mono text-xs tabular-nums">
                {seedTitles.length} liked anchor books
              </span>
              <span className="mx-1.5 text-neutral-300" aria-hidden="true">·</span>
              <span className="font-mono text-xs tabular-nums">
                {history.length} saved history entries
              </span>
              <span className="mx-1.5 text-neutral-300" aria-hidden="true">·</span>
              <span>
                {preferences.preferredLanguage === 'All'
                  ? 'All languages'
                  : preferences.preferredLanguage}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <label className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
              <span>Results</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-mono text-[#111827] focus:border-[#1E3A8A] focus:outline-none"
              >
                <option value={5}>Top 5</option>
                <option value={10}>Top 10</option>
                <option value={15}>Top 15</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-[#4B5563] cursor-pointer">
              <input
                type="checkbox"
                checked={excludeRead}
                onChange={(e) => setExcludeRead(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1E3A8A]"
              />
              <span>Hide read & reading</span>
            </label>
          </div>
        </div>
      </section>

      {/* Recommendations Grid (Horizontal editorial cards for clarity) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {recommendations.map((rec, index) => (
          <div key={rec.book.id} className="relative flex flex-col">
            <BookCard
              book={rec.book}
              layout="horizontal"
              matchPercentage={rec.matchPercentage}
              reasons={rec.reasons}
              readingStatus={historyMap.get(rec.book.id)?.status}
              onSelect={onSelectBook}
              onSetStatus={onSetStatus}
            />
            <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-[#6B7280]">
              <span className="font-mono tabular-nums">
                Rank #{index + 1} · Cosine {rec.cosineScore.toFixed(3)}
              </span>
              {rec.sharedKeywords.length > 0 && (
                <span className="truncate max-w-[65%]">
                  Keywords: {rec.sharedKeywords.join(', ')}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
