import { useEffect, useMemo } from 'react';
import { BookOpen, Bookmark, Check, Star, X } from 'lucide-react';
import { Book, ReadingHistoryEntry, ReadingStatus } from '../types/book';
import { getSimilarBooks, getTopTfidfTerms } from '../ml/recommendationEngine';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  historyEntry?: ReadingHistoryEntry;
  matchPercentage?: number;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
  onRateBook: (bookId: number, rating: number) => void;
}

export function BookDetailModal({
  book,
  historyEntry,
  matchPercentage,
  onClose,
  onSelectBook,
  onSetStatus,
  onRateBook,
}: BookDetailModalProps) {
  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  const similarBooks = useMemo(() => (book ? getSimilarBooks(book.id, 4) : []), [book]);
  const topTerms = useMemo(() => (book ? getTopTfidfTerms(book.id, 6) : []), [book]);

  if (!book) return null;

  const statusOptions: Array<{ value: ReadingStatus; label: string }> = [
    { value: 'want', label: 'Want to Read' },
    { value: 'reading', label: 'Currently Reading' },
    { value: 'read', label: 'Read' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <span>{book.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{book.language}</span>
            {typeof matchPercentage === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                  {matchPercentage}% match
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6B7280] hover:bg-neutral-100 hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            aria-label="Close book details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="w-48 shrink-0 self-center md:self-start">
              <BookCover book={book} size="lg" />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="book-detail-title"
                className="font-display text-2xl font-semibold leading-tight text-[#111827] md:text-3xl"
              >
                {book.title}
              </h2>
              <p className="mt-1 text-base text-[#4B5563]">by {book.author}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#4B5563] border-y border-neutral-100 py-3">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#111827]">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                  {book.rating.toFixed(1)} average rating
                </span>
                <span aria-hidden="true" className="text-neutral-300">·</span>
                <span className="font-mono tabular-nums">
                  {book.year > 0 ? book.year : `${Math.abs(book.year)} BCE`}
                </span>
                <span aria-hidden="true" className="text-neutral-300">·</span>
                <span className="font-mono tabular-nums">{book.pages} pages</span>
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-[#374151]">
                {book.description}
              </p>

              {/* Reading List Actions */}
              <div className="mt-6">
                <p className="mb-2 text-xs font-medium text-[#6B7280]">Add to your reading list</p>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((opt) => {
                    const active = historyEntry?.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onSetStatus(book.id, active ? null : opt.value)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                          active
                            ? opt.value === 'read'
                              ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                              : opt.value === 'reading'
                                ? 'border-[#B45309] bg-amber-50 text-[#B45309]'
                                : 'border-[#1E3A8A] bg-[#EFF6FF] text-[#1E3A8A]'
                            : 'border-neutral-200 bg-white text-[#374151] hover:bg-neutral-50'
                        }`}
                      >
                        {opt.value === 'want' && <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
                        {opt.value === 'reading' && <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                        {opt.value === 'read' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal rating feedback loop */}
              {(historyEntry?.status === 'read' || historyEntry?.status === 'reading') && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium text-[#6B7280]">Your rating (refines recommendations):</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const filled = (historyEntry.userRating ?? 0) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => onRateBook(book.id, star)}
                          className="p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
                          aria-label={`Rate ${star} out of 5 stars`}
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              filled ? 'fill-amber-400 text-amber-500' : 'text-neutral-300 hover:text-amber-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Key TF-IDF terms */}
              {topTerms.length > 0 && (
                <div className="mt-6 pt-4 border-t border-neutral-100">
                  <p className="text-xs text-[#6B7280]">
                    Top TF-IDF keywords:{' '}
                    <span className="font-mono text-[#374151]">
                      {topTerms.map((t) => t.term).join(' · ')}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Similar Books via Cosine Similarity */}
          <div className="mt-10 border-t border-neutral-200 pt-6">
            <h3 className="font-display text-lg font-semibold text-[#111827]">
              Similar Books
            </h3>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Ranked by TF-IDF Cosine Similarity against this book&apos;s genre, author, and description.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {similarBooks.map((sim) => (
                <button
                  key={sim.book.id}
                  type="button"
                  onClick={() => onSelectBook(sim.book)}
                  className="group flex flex-col rounded-lg border border-neutral-200 bg-white p-3 text-left transition-colors hover:border-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                >
                  <BookCover book={sim.book} size="sm" />
                  <p className="mt-2.5 font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                    {sim.similarityPercentage}% similar
                  </p>
                  <p className="mt-0.5 font-display text-sm font-semibold leading-snug text-[#111827] group-hover:text-[#1E3A8A] line-clamp-2">
                    {sim.book.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B7280] truncate">{sim.book.author}</p>
                  {sim.sharedKeywords.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-[#6B7280] truncate">
                      {sim.sharedKeywords.slice(0, 3).join(', ')}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
