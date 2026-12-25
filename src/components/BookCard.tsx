import { BookOpen, Bookmark, Check, Star } from 'lucide-react';
import { Book, ReadingStatus } from '../types/book';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  readingStatus?: ReadingStatus;
  matchPercentage?: number;
  reasons?: string[];
  onSelect: (book: Book) => void;
  onSetStatus: (bookId: number, status: ReadingStatus | null) => void;
  layout?: 'vertical' | 'horizontal';
}

const STATUS_LABEL: Record<ReadingStatus, string> = {
  read: 'Read',
  reading: 'Reading',
  want: 'Want to Read',
};

export function BookCard({
  book,
  readingStatus,
  matchPercentage,
  reasons,
  onSelect,
  onSetStatus,
  layout = 'vertical',
}: BookCardProps) {
  const isHorizontal = layout === 'horizontal';

  return (
    <article
      className={`group flex h-full rounded-lg border border-neutral-200 bg-white transition-colors duration-200 hover:border-neutral-300 ${
        isHorizontal ? 'flex-col sm:flex-row gap-5 p-4' : 'flex-col p-4'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(book)}
        className={`block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 rounded-md ${
          isHorizontal ? 'w-32 sm:w-36 shrink-0 self-start' : 'w-full'
        }`}
      >
        <BookCover book={book} size="md" />
      </button>

      <div className={`flex min-w-0 flex-1 flex-col ${isHorizontal ? '' : 'mt-4'}`}>
        {/* Clean unboxed inline metadata — zero pills */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B7280]">
          {typeof matchPercentage === 'number' && (
            <>
              <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                {matchPercentage}% match
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#374151]">
            <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
            {book.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{book.genre}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {book.year > 0 ? book.year : `${Math.abs(book.year)} BCE`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(book)}
          className="mt-2 text-left focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-display text-lg font-semibold leading-snug text-[#111827] group-hover:text-[#1E3A8A] transition-colors line-clamp-2">
            {book.title}
          </h3>
        </button>

        <p className="mt-0.5 text-sm text-[#4B5563] truncate">
          {book.author}
          <span className="mx-1.5 text-neutral-300" aria-hidden="true">·</span>
          <span className="text-[#6B7280]">{book.language}</span>
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563] line-clamp-3">
          {book.description}
        </p>

        {reasons && reasons.length > 0 && (
          <p className="mt-2.5 text-xs text-[#1E3A8A]">
            {reasons[0]}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-neutral-100">
          <div className="flex items-center gap-1" role="group" aria-label={`Reading status for ${book.title}`}>
            {(['want', 'reading', 'read'] as ReadingStatus[]).map((status) => {
              const active = readingStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onSetStatus(book.id, active ? null : status)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                    active
                      ? status === 'read'
                        ? 'bg-emerald-50 text-[#15803D]'
                        : status === 'reading'
                          ? 'bg-amber-50 text-[#B45309]'
                          : 'bg-[#EFF6FF] text-[#1E3A8A]'
                      : 'text-[#6B7280] hover:bg-neutral-100 hover:text-[#111827]'
                  }`}
                  aria-pressed={active}
                >
                  {status === 'want' && <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
                  {status === 'reading' && <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                  {status === 'read' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{status === 'reading' ? 'Reading' : STATUS_LABEL[status] === 'Want to Read' ? 'Save' : 'Read'}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onSelect(book)}
            className="text-xs font-medium text-[#1E3A8A] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
