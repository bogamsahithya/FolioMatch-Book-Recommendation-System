import { useState } from 'react';
import { Book } from '../types/book';

interface GenreTheme {
  bg: string;
  ink: string;
  accent: string;
  rule: string;
}

const GENRE_THEMES: Record<string, GenreTheme> = {
  'Science Fiction': { bg: '#162544', ink: '#F1F5F9', accent: '#93C5FD', rule: 'rgba(147,197,253,0.35)' },
  Fantasy: { bg: '#203832', ink: '#F0F4F2', accent: '#A7C7B7', rule: 'rgba(167,199,183,0.35)' },
  'Mystery & Thriller': { bg: '#1F2937', ink: '#F3F4F6', accent: '#D1D5DB', rule: 'rgba(209,213,219,0.3)' },
  'Literary Fiction': { bg: '#334155', ink: '#F8FAFC', accent: '#CBD5E1', rule: 'rgba(203,213,225,0.32)' },
  'Historical Fiction': { bg: '#3B2F2F', ink: '#F6F3F2', accent: '#D6B8A8', rule: 'rgba(214,184,168,0.32)' },
  'Science & Nature': { bg: '#1B3A4B', ink: '#F0F6F9', accent: '#99CDD8', rule: 'rgba(153,205,216,0.35)' },
  Psychology: { bg: '#2E3148', ink: '#F3F4F8', accent: '#B8BFE0', rule: 'rgba(184,191,224,0.35)' },
  'Self-Development': { bg: '#263849', ink: '#F2F6FA', accent: '#9FC1DB', rule: 'rgba(159,193,219,0.35)' },
  'Biography & Memoir': { bg: '#3A3A38', ink: '#F5F5F4', accent: '#D6D3D1', rule: 'rgba(214,211,209,0.32)' },
  Philosophy: { bg: '#27272A', ink: '#F4F4F5', accent: '#C4B5A5', rule: 'rgba(196,181,165,0.32)' },
  Classics: { bg: '#1E293B', ink: '#F8FAFC', accent: '#E2D2B5', rule: 'rgba(226,210,181,0.38)' },
};

const DEFAULT_THEME: GenreTheme = {
  bg: '#1E3A8A',
  ink: '#F8FAFC',
  accent: '#BFDBFE',
  rule: 'rgba(191,219,254,0.35)',
};

function CoverMotif({ genre, color }: { genre: string; color: string }) {
  switch (genre) {
    case 'Science Fiction':
      return (
        <svg viewBox="0 0 64 32" className="w-12 h-6" fill="none" stroke={color} strokeWidth="1.2">
          <circle cx="32" cy="16" r="8" />
          <ellipse cx="32" cy="16" rx="22" ry="6" transform="rotate(-14 32 16)" />
        </svg>
      );
    case 'Fantasy':
      return (
        <svg viewBox="0 0 64 32" className="w-12 h-6" fill="none" stroke={color} strokeWidth="1.2">
          <path d="M18 28V16a14 14 0 0 1 28 0v12" />
          <path d="M24 28V17a8 8 0 0 1 16 0v11" />
          <line x1="12" y1="28" x2="52" y2="28" />
        </svg>
      );
    case 'Science & Nature':
      return (
        <svg viewBox="0 0 64 32" className="w-12 h-6" fill="none" stroke={color} strokeWidth="1.2">
          <circle cx="24" cy="16" r="10" />
          <circle cx="40" cy="16" r="10" />
          <line x1="32" y1="4" x2="32" y2="28" />
        </svg>
      );
    case 'Mystery & Thriller':
      return (
        <svg viewBox="0 0 64 32" className="w-12 h-6" fill="none" stroke={color} strokeWidth="1.2">
          <path d="M12 16 Q32 2 52 16 Q32 30 12 16Z" />
          <circle cx="32" cy="16" r="4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 32" className="w-12 h-6" fill="none" stroke={color} strokeWidth="1.2">
          <polygon points="32,4 44,16 32,28 20,16" />
          <line x1="8" y1="16" x2="18" y2="16" />
          <line x1="46" y1="16" x2="56" y2="16" />
        </svg>
      );
  }
}

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BookCover({ book, size = 'md', className = '' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const theme = GENRE_THEMES[book.genre] ?? DEFAULT_THEME;
  const hasPhoto = Boolean(book.coverImageUrl) && !imgFailed;

  const sizeStyles =
    size === 'sm'
      ? { title: 'text-xs leading-snug', author: 'text-[10px]', pad: 'p-2.5', showMotif: false }
      : size === 'lg'
        ? { title: 'text-xl leading-tight', author: 'text-xs', pad: 'p-5', showMotif: true }
        : { title: 'text-sm leading-snug', author: 'text-[11px]', pad: 'p-3.5', showMotif: true };

  if (hasPhoto) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-md bg-neutral-100 select-none ${className}`}
      >
        <img
          src={book.coverImageUrl}
          alt={`Cover illustration for ${book.title} by ${book.author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-3 pt-10"
          aria-hidden="true"
        >
          <p className="font-display text-sm font-semibold leading-tight text-white line-clamp-2">
            {book.title}
          </p>
          <p className="mt-0.5 text-[11px] text-white/85 truncate">{book.author}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`cover-linen relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-md select-none ${sizeStyles.pad} ${className}`}
      style={{ backgroundColor: theme.bg, color: theme.ink }}
      role="img"
      aria-label={`Book cover for ${book.title} by ${book.author}`}
    >
      {/* Subtle double hairline border framing the jacket */}
      <div
        className="pointer-events-none absolute inset-2 rounded-[2px] border"
        style={{ borderColor: theme.rule }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2 pt-0.5">
        <span
          className="truncate text-[9px] font-medium tracking-[0.06em]"
          style={{ color: theme.accent }}
        >
          {book.genre}
        </span>
        <span className="font-mono text-[9px] tabular-nums opacity-70">
          {book.year > 0 ? book.year : `${Math.abs(book.year)} BCE`}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-1">
        <p className={`font-display font-semibold tracking-tight line-clamp-4 ${sizeStyles.title}`}>
          {book.title}
        </p>
        {sizeStyles.showMotif && (
          <div className="mt-3 opacity-80">
            <CoverMotif genre={book.genre} color={theme.accent} />
          </div>
        )}
      </div>

      <div
        className="relative z-10 border-t pt-2 text-center"
        style={{ borderColor: theme.rule }}
      >
        <p className={`truncate font-medium tracking-wide opacity-90 ${sizeStyles.author}`}>
          {book.author}
        </p>
      </div>
    </div>
  );
}
