import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import {
  Book,
  NavPage,
  ReadingHistoryEntry,
  ReadingStatus,
  RecommendationResult,
  UserPreferences,
} from '../types/book';
import { ALL_GENRES, BOOKS_DATASET, HERO_LIBRARY_IMAGE } from '../data/books';
import { BookCard } from '../components/BookCard';

interface HomeDashboardProps {
  preferences: UserPreferences;
  history: ReadingHistoryEntry[];
  recommendations: RecommendationResult[];
  onNavigate: (page: NavPage) => void;
  onSelectBook: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
}

export function HomeDashboard({
  preferences,
  history,
  recommendations,
  onNavigate,
  onSelectBook,
  onSetStatus,
}: HomeDashboardProps) {
  const historyMap = useMemo(() => {
    const map = new Map<number, ReadingHistoryEntry>();
    for (const entry of history) map.set(entry.bookId, entry);
    return map;
  }, [history]);

  const readBooks = useMemo(
    () =>
      history
        .filter((h) => h.status === 'read')
        .map((h) => BOOKS_DATASET.find((b) => b.id === h.bookId))
        .filter((b): b is Book => Boolean(b)),
    [history]
  );

  const favoriteGenre = useMemo(() => {
    if (readBooks.length > 0) {
      const counts = new Map<string, number>();
      for (const b of readBooks) {
        counts.set(b.genre, (counts.get(b.genre) ?? 0) + 1);
      }
      const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
      return sorted[0][0];
    }
    return preferences.favoriteGenres[0] ?? 'Science Fiction';
  }, [readBooks, preferences.favoriteGenres]);

  const genreChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of BOOKS_DATASET) {
      counts.set(b.genre, (counts.get(b.genre) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);
  }, []);

  const ratingChartData = useMemo(() => {
    const buckets = [
      { range: '3.8–3.9', min: 3.8, max: 3.99, count: 0 },
      { range: '4.0–4.1', min: 4.0, max: 4.19, count: 0 },
      { range: '4.2–4.3', min: 4.2, max: 4.39, count: 0 },
      { range: '4.4–4.5', min: 4.4, max: 4.59, count: 0 },
      { range: '4.6+', min: 4.6, max: 5.0, count: 0 },
    ];
    for (const b of BOOKS_DATASET) {
      const bucket = buckets.find((bk) => b.rating >= bk.min && b.rating <= bk.max);
      if (bucket) bucket.count += 1;
    }
    return buckets.map(({ range, count }) => ({ range, count }));
  }, []);

  const topRatedBooks = useMemo(
    () =>
      [...BOOKS_DATASET]
        .sort((a, b) => b.rating - a.rating || b.year - a.year)
        .slice(0, 4),
    []
  );

  return (
    <div className="space-y-10">
      {/* Editorial Hero Split */}
      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 lg:col-span-7 lg:p-10">
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#111827] sm:text-4xl">
              Discover your next favourite book with content-based intelligence
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#4B5563]">
              FolioMatch analyzes genre, authorship, and rich book descriptions using
              TF-IDF Vectorization and Cosine Similarity — adapting immediately as you
              save, read, and rate titles from the catalog.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('recommended')}
                className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                <span>View Recommendations</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('preferences')}
                className="rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-[#111827] whitespace-nowrap transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                Edit Preferences
              </button>
            </div>
          </div>

          <div className="relative min-h-[220px] lg:col-span-5">
            <img
              src={HERO_LIBRARY_IMAGE}
              alt="Calm minimalist modern library reading room lined with linen and indigo hardcover books"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Clean 4-column Summary Metrics Row */}
      <section aria-label="Reading summary metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium text-[#6B7280]">Total Books</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
            {BOOKS_DATASET.length}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Across curated catalog</p>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium text-[#6B7280]">Available Genres</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
            {ALL_GENRES.length}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Fiction & non-fiction</p>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium text-[#6B7280]">Books Read</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
            {readBooks.length}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Refining your TF-IDF profile</p>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium text-[#6B7280]">Favourite Genre</p>
          <p className="mt-2 font-display text-xl font-semibold text-[#1E3A8A] leading-tight truncate">
            {favoriteGenre}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Top signal in your library</p>
        </div>
      </section>

      {/* Personalized Recommendations Spotlight */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4 border-b border-neutral-200 pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111827]">
              Personalized Recommendations
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Top matches scored against your genres, authors, and reading history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recommended')}
            className="text-sm font-medium text-[#1E3A8A] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
          >
            See all 10
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {recommendations.slice(0, 4).map((rec) => (
            <BookCard
              key={rec.book.id}
              book={rec.book}
              matchPercentage={rec.matchPercentage}
              reasons={rec.reasons}
              readingStatus={historyMap.get(rec.book.id)?.status}
              onSelect={onSelectBook}
              onSetStatus={onSetStatus}
            />
          ))}
        </div>
      </section>

      {/* Data Visualizations (Genre & Rating Distribution) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[#111827]">
            Books by Genre
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Catalog coverage across all {ALL_GENRES.length} literary categories.
          </p>
          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={genreChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, bottom: 4, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis
                  type="number"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="genre"
                  width={126}
                  tick={{ fill: '#374151', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    fontSize: '12px',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="count" name="Books" fill="#1E3A8A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#111827]">
            Average Rating Distribution
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Number of titles in each community rating band.
          </p>
          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ratingChartData}
                margin={{ top: 8, right: 12, bottom: 8, left: -12 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis
                  dataKey="range"
                  tick={{ fill: '#374151', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    fontSize: '12px',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="count" name="Books" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Top-Rated Books */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4 border-b border-neutral-200 pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111827]">
              Top-Rated Books
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Highest-rated titles across the entire 120-book catalog.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-sm font-medium text-[#1E3A8A] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
          >
            Browse catalog
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {topRatedBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              readingStatus={historyMap.get(book.id)?.status}
              onSelect={onSelectBook}
              onSetStatus={onSetStatus}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
