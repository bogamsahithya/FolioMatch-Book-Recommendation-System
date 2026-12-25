import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { Book, ReadingHistoryEntry, ReadingStatus } from '../types/book';
import { ALL_GENRES, ALL_LANGUAGES, BOOKS_DATASET } from '../data/books';
import { getSimilarBooks } from '../ml/recommendationEngine';
import { BookCard } from '../components/BookCard';

interface DiscoverBooksProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  history: ReadingHistoryEntry[];
  onSelectBook: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
}

type SortKey = 'rating-desc' | 'year-desc' | 'title-asc' | 'year-asc';

export function DiscoverBooks({
  searchQuery,
  onSearchChange,
  history,
  onSelectBook,
  onSetStatus,
}: DiscoverBooksProps) {
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(3.8);
  const [sortBy, setSortBy] = useState<SortKey>('rating-desc');
  const [showSimilarTool, setShowSimilarTool] = useState<boolean>(false);
  const [seedBookId, setSeedBookId] = useState<number>(BOOKS_DATASET[0].id);

  const historyMap = useMemo(() => {
    const map = new Map<number, ReadingHistoryEntry>();
    for (const entry of history) map.set(entry.bookId, entry);
    return map;
  }, [history]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = BOOKS_DATASET.filter((book) => {
      if (selectedGenre !== 'All' && book.genre !== selectedGenre) return false;
      if (selectedLanguage !== 'All' && book.language !== selectedLanguage) return false;
      if (book.rating < minRating) return false;
      if (q) {
        const hay = `${book.title} ${book.author} ${book.genre} ${book.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating || b.year - a.year;
      if (sortBy === 'year-desc') return b.year - a.year;
      if (sortBy === 'year-asc') return a.year - b.year;
      return a.title.localeCompare(b.title);
    });
    return list;
  }, [searchQuery, selectedGenre, selectedLanguage, minRating, sortBy]);

  const similarResults = useMemo(() => getSimilarBooks(seedBookId, 4), [seedBookId]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGenre !== 'All' ||
    selectedLanguage !== 'All' ||
    minRating > 3.8;

  const resetFilters = () => {
    onSearchChange('');
    setSelectedGenre('All');
    setSelectedLanguage('All');
    setMinRating(3.8);
    setSortBy('rating-desc');
  };

  return (
    <div className="space-y-8">
      <header className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          Discover Books
        </h1>
        <p className="mt-1.5 text-sm text-[#4B5563]">
          Search across all {BOOKS_DATASET.length} titles by name, author, theme, genre, language, or minimum rating.
        </p>
      </header>

      {/* Filters Toolbar */}
      <section className="rounded-lg border border-neutral-200 bg-white p-5 space-y-5">
        {/* Genre segmented / interactive filter row */}
        <div>
          <p className="mb-2 text-xs font-medium text-[#6B7280]">Filter by genre</p>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...ALL_GENRES].map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                    active
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-neutral-100 text-[#374151] hover:bg-neutral-200/70'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-3 lg:grid-cols-4 items-end">
          <div>
            <label htmlFor="discover-language" className="block text-xs font-medium text-[#6B7280]">
              Language
            </label>
            <select
              id="discover-language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1E3A8A] focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]"
            >
              <option value="All">All languages</option>
              {ALL_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="discover-rating" className="flex items-center justify-between text-xs font-medium text-[#6B7280]">
              <span>Minimum rating</span>
              <span className="font-mono font-semibold text-[#111827] tabular-nums">{minRating.toFixed(1)}+</span>
            </label>
            <input
              id="discover-rating"
              type="range"
              min="3.8"
              max="4.6"
              step="0.1"
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="mt-3 w-full accent-[#1E3A8A]"
            />
          </div>

          <div>
            <label htmlFor="discover-sort" className="block text-xs font-medium text-[#6B7280]">
              Sort by
            </label>
            <select
              id="discover-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1E3A8A] focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]"
            >
              <option value="rating-desc">Highest rated</option>
              <option value="year-desc">Newest published</option>
              <option value="year-asc">Oldest published</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="font-mono text-xs text-[#6B7280] tabular-nums">
              {filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-[#374151] whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Collapsible Find Similar Books Widget */}
      <section className="rounded-lg border border-neutral-200 bg-white">
        <button
          type="button"
          onClick={() => setShowSimilarTool((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E3A8A] rounded-lg"
          aria-expanded={showSimilarTool}
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111827]">
              Find Similar Books by Title
            </h2>
            <p className="text-xs text-[#6B7280]">
              Pick any book to run instant TF-IDF Cosine Similarity matching across the catalog.
            </p>
          </div>
          {showSimilarTool ? (
            <ChevronUp className="h-5 w-5 text-[#6B7280]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#6B7280]" aria-hidden="true" />
          )}
        </button>

        {showSimilarTool && (
          <div className="border-t border-neutral-200 px-5 py-5 space-y-5">
            <div className="max-w-md">
              <label htmlFor="similar-seed-select" className="block text-xs font-medium text-[#6B7280]">
                Reference book
              </label>
              <select
                id="similar-seed-select"
                value={seedBookId}
                onChange={(e) => setSeedBookId(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1E3A8A] focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]"
              >
                {BOOKS_DATASET.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {similarResults.map((sim) => (
                <BookCard
                  key={sim.book.id}
                  book={sim.book}
                  matchPercentage={sim.similarityPercentage}
                  reasons={
                    sim.sharedKeywords.length > 0
                      ? [`Shared terms: ${sim.sharedKeywords.slice(0, 3).join(', ')}`]
                      : undefined
                  }
                  readingStatus={historyMap.get(sim.book.id)?.status}
                  onSelect={onSelectBook}
                  onSetStatus={onSetStatus}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Catalog Grid */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[#111827]">
            No matching books found
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Try clearing your search query or lowering the minimum rating threshold.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-md bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              readingStatus={historyMap.get(book.id)?.status}
              onSelect={onSelectBook}
              onSetStatus={onSetStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}
