import { useMemo, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { Book, NavPage, ReadingHistoryEntry, ReadingStatus } from '../types/book';
import { BOOKS_DATASET } from '../data/books';
import { BookCover } from '../components/BookCover';

interface ReadingHistoryPageProps {
  history: ReadingHistoryEntry[];
  onSelectBook: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
  onRateBook: (bookId: number, rating: number) => void;
  onNavigate: (page: NavPage) => void;
}

type FilterTab = 'all' | ReadingStatus;

const STATUS_OPTIONS: Array<{ value: ReadingStatus; label: string }> = [
  { value: 'want', label: 'Want to Read' },
  { value: 'reading', label: 'Currently Reading' },
  { value: 'read', label: 'Read' },
];

export function ReadingHistoryPage({
  history,
  onSelectBook,
  onSetStatus,
  onRateBook,
  onNavigate,
}: ReadingHistoryPageProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const enriched = useMemo(() => {
    return history
      .map((entry) => {
        const book = BOOKS_DATASET.find((b) => b.id === entry.bookId);
        return book ? { entry, book } : null;
      })
      .filter((x): x is { entry: ReadingHistoryEntry; book: Book } => Boolean(x))
      .sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
  }, [history]);

  const counts = useMemo(
    () => ({
      all: enriched.length,
      read: enriched.filter((x) => x.entry.status === 'read').length,
      reading: enriched.filter((x) => x.entry.status === 'reading').length,
      want: enriched.filter((x) => x.entry.status === 'want').length,
    }),
    [enriched]
  );

  const visibleItems = useMemo(
    () =>
      activeTab === 'all'
        ? enriched
        : enriched.filter((x) => x.entry.status === activeTab),
    [enriched, activeTab]
  );

  const tabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'read', label: `Read (${counts.read})` },
    { id: 'reading', label: `Currently Reading (${counts.reading})` },
    { id: 'want', label: `Want to Read (${counts.want})` },
  ];

  return (
    <div className="space-y-8">
      <header className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          My Reading History
        </h1>
        <p className="mt-1.5 text-sm text-[#4B5563]">
          Manage books you&apos;ve finished, started, or saved. Your personal star ratings dynamically weight future recommendations.
        </p>
      </header>

      {/* Segmented shelf filter tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-neutral-100 p-1 w-fit" role="tablist">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                active
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[#111827]">
            No books on this shelf yet
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Explore the catalog or your personalized recommendations to save titles here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="mt-4 rounded-md bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Browse Discover Books
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white divide-y divide-neutral-200">
          {visibleItems.map(({ book, entry }) => (
            <div
              key={book.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="w-14 shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                >
                  <BookCover book={book} size="sm" />
                </button>
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="text-left focus-visible:outline-none focus-visible:underline"
                  >
                    <h2 className="font-display text-base font-semibold text-[#111827] hover:text-[#1E3A8A] truncate">
                      {book.title}
                    </h2>
                  </button>
                  <p className="text-sm text-[#4B5563] truncate">
                    {book.author}
                    <span className="mx-1.5 text-neutral-300" aria-hidden="true">·</span>
                    <span className="text-[#6B7280]">{book.genre}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B7280] font-mono tabular-nums">
                    Catalog rating {book.rating.toFixed(1)} · {book.year > 0 ? book.year : `${Math.abs(book.year)} BCE`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                {/* Personal rating */}
                <div className="flex items-center gap-0.5" aria-label={`Your rating for ${book.title}`}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = (entry.userRating ?? 0) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => onRateBook(book.id, star)}
                        className="p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            filled
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-neutral-300 hover:text-amber-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Status selector */}
                <select
                  value={entry.status}
                  onChange={(e) => onSetStatus(book.id, e.target.value as ReadingStatus)}
                  aria-label={`Reading status for ${book.title}`}
                  className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#111827] focus:border-[#1E3A8A] focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onSetStatus(book.id, null)}
                  className="rounded-md p-2 text-[#6B7280] hover:bg-red-50 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                  aria-label={`Remove ${book.title} from reading history`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
