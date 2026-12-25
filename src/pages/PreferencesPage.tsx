import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, X } from 'lucide-react';
import { NavPage, UserPreferences } from '../types/book';
import { ALL_AUTHORS, ALL_GENRES, ALL_LANGUAGES, BOOKS_DATASET } from '../data/books';

interface PreferencesPageProps {
  preferences: UserPreferences;
  onSavePreferences: (next: UserPreferences) => void;
  onNavigate: (page: NavPage) => void;
}

export function PreferencesPage({
  preferences,
  onSavePreferences,
  onNavigate,
}: PreferencesPageProps) {
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(preferences.favoriteGenres);
  const [favoriteAuthors, setFavoriteAuthors] = useState<string[]>(preferences.favoriteAuthors);
  const [authorInput, setAuthorInput] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<string>(preferences.preferredLanguage);
  const [minRating, setMinRating] = useState<number>(preferences.minRating);
  const [maxRating, setMaxRating] = useState<number>(preferences.maxRating);
  const [seedBookIds, setSeedBookIds] = useState<number[]>(preferences.seedBookIds);
  const [bookSearch, setBookSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleGenre = (genre: string) => {
    setSavedNotice(false);
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const addAuthor = (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    if (!favoriteAuthors.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setFavoriteAuthors((prev) => [...prev, trimmed]);
      setSavedNotice(false);
    }
    setAuthorInput('');
  };

  const removeAuthor = (name: string) => {
    setSavedNotice(false);
    setFavoriteAuthors((prev) => prev.filter((a) => a !== name));
  };

  const toggleSeedBook = (bookId: number) => {
    setSavedNotice(false);
    setSeedBookIds((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const authorSuggestions = useMemo(() => {
    const q = authorInput.trim().toLowerCase();
    if (!q) return [];
    return ALL_AUTHORS.filter(
      (a) => a.toLowerCase().includes(q) && !favoriteAuthors.includes(a)
    ).slice(0, 6);
  }, [authorInput, favoriteAuthors]);

  const filteredSeedBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    const list = q
      ? BOOKS_DATASET.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.genre.toLowerCase().includes(q)
        )
      : BOOKS_DATASET;
    return list.slice(0, 12);
  }, [bookSearch]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMin = Math.min(minRating, maxRating);
    const safeMax = Math.max(minRating, maxRating);
    onSavePreferences({
      favoriteGenres,
      favoriteAuthors,
      preferredLanguage,
      minRating: safeMin,
      maxRating: safeMax,
      seedBookIds,
    });
    setSavedNotice(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <header className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          My Preferences
        </h1>
        <p className="mt-1.5 text-sm text-[#4B5563]">
          Choose the genres, authors, language, rating range, and books you already love. Saving updates your TF-IDF profile immediately.
        </p>
      </header>

      {/* Favourite Genres */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#111827]">
            1. Favourite Genres
          </h2>
          <span className="font-mono text-xs text-[#6B7280] tabular-nums">
            {favoriteGenres.length} selected
          </span>
        </div>
        <p className="mt-1 text-sm text-[#6B7280]">
          Select as many genres as you enjoy reading.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {ALL_GENRES.map((genre) => {
            const active = favoriteGenres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  active
                    ? 'border-[#1E3A8A] bg-[#EFF6FF] text-[#1E3A8A]'
                    : 'border-neutral-200 bg-white text-[#374151] hover:bg-neutral-50'
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{genre}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Favourite Authors */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-[#111827]">
          2. Favourite Authors
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Add authors whose writing style or themes you gravitate toward.
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addAuthor(authorInput);
                }
              }}
              placeholder="Type an author name (e.g., Agatha Christie)"
              className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1E3A8A] focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]"
            />
            {authorSuggestions.length > 0 && (
              <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm">
                {authorSuggestions.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => addAuthor(name)}
                      className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm text-[#111827] hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
                    >
                      <span>{name}</span>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={() => addAuthor(authorInput)}
            className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-[#111827] whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Add Author
          </button>
        </div>

        {favoriteAuthors.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {favoriteAuthors.map((author) => (
              <button
                key={author}
                type="button"
                onClick={() => removeAuthor(author)}
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm text-[#111827] hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors"
                title={`Remove ${author}`}
              >
                <span>{author}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#6B7280]">No authors added yet.</p>
        )}
      </section>

      {/* Language & Rating Range */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-[#111827]">
          3. Language & Rating Range
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="pref-language" className="block text-xs font-medium text-[#6B7280]">
              Preferred Language
            </label>
            <select
              id="pref-language"
              value={preferredLanguage}
              onChange={(e) => {
                setPreferredLanguage(e.target.value);
                setSavedNotice(false);
              }}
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
            <label htmlFor="pref-min-rating" className="flex justify-between text-xs font-medium text-[#6B7280]">
              <span>Minimum Rating</span>
              <span className="font-mono font-semibold text-[#111827] tabular-nums">{minRating.toFixed(1)}</span>
            </label>
            <input
              id="pref-min-rating"
              type="range"
              min="3.5"
              max="4.8"
              step="0.1"
              value={minRating}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMinRating(v);
                if (v > maxRating) setMaxRating(v);
                setSavedNotice(false);
              }}
              className="mt-3 w-full accent-[#1E3A8A]"
            />
          </div>

          <div>
            <label htmlFor="pref-max-rating" className="flex justify-between text-xs font-medium text-[#6B7280]">
              <span>Maximum Rating</span>
              <span className="font-mono font-semibold text-[#111827] tabular-nums">{maxRating.toFixed(1)}</span>
            </label>
            <input
              id="pref-max-rating"
              type="range"
              min="3.8"
              max="5.0"
              step="0.1"
              value={maxRating}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMaxRating(v);
                if (v < minRating) setMinRating(v);
                setSavedNotice(false);
              }}
              className="mt-3 w-full accent-[#1E3A8A]"
            />
          </div>
        </div>
      </section>

      {/* Books Already Loved (TF-IDF Seed Anchors) */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#111827]">
            4. Books You Already Liked
          </h2>
          <span className="font-mono text-xs text-[#6B7280] tabular-nums">
            {seedBookIds.length} anchor books
          </span>
        </div>
        <p className="mt-1 text-sm text-[#6B7280]">
          Selecting favourite titles gives the TF-IDF Cosine Similarity model strong thematic examples to learn from.
        </p>

        <input
          type="text"
          value={bookSearch}
          onChange={(e) => setBookSearch(e.target.value)}
          placeholder="Search catalog to pick liked books..."
          className="mt-4 w-full max-w-md rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1E3A8A] focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]"
        />

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSeedBooks.map((book) => {
            const active = seedBookIds.includes(book.id);
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => toggleSeedBook(book.id)}
                className={`flex items-start justify-between gap-3 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  active
                    ? 'border-[#1E3A8A] bg-[#EFF6FF]'
                    : 'border-neutral-200 bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#111827] truncate">{book.title}</p>
                  <p className="text-xs text-[#6B7280] truncate">
                    {book.author} · {book.genre}
                  </p>
                </div>
                {active && (
                  <Check className="h-4 w-4 shrink-0 text-[#1E3A8A] mt-0.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5">
        <div className="text-sm">
          {savedNotice ? (
            <span className="font-medium text-[#15803D]">
              Preferences saved. Your TF-IDF recommendations are updated.
            </span>
          ) : (
            <span className="text-[#6B7280]">
              Save changes to recompute match percentages across all 120 books.
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
          >
            Save Preferences
          </button>
          <button
            type="button"
            onClick={() => {
              const safeMin = Math.min(minRating, maxRating);
              const safeMax = Math.max(minRating, maxRating);
              onSavePreferences({
                favoriteGenres,
                favoriteAuthors,
                preferredLanguage,
                minRating: safeMin,
                maxRating: safeMax,
                seedBookIds,
              });
              onNavigate('recommended');
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-[#111827] whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <span>See Recommendations</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
