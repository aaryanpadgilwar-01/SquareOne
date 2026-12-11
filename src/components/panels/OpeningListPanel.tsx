import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Star, X } from 'lucide-react';
import {
  OpeningCategory,
  OpeningDifficulty,
  OpeningEntry,
  OpeningProgress,
} from '../../types/chess';

interface OpeningListPanelProps {
  openings: OpeningEntry[];
  selectedOpeningId: string | null;
  favorites: string[];
  progressByOpening: Record<string, OpeningProgress>;
  onSelectOpening: (opening: OpeningEntry) => void;
  onToggleFavorite: (openingId: string) => void;
  onCloseMobile?: () => void;
}

const CATEGORIES: OpeningCategory[] = [
  '1.e4 Openings',
  '1.d4 Openings',
  'Flank Openings',
  'Gambits',
  'Defenses',
];

const DIFFICULTY_STYLES: Record<OpeningDifficulty, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Intermediate: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Advanced: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export const OpeningListPanel: React.FC<OpeningListPanelProps> = ({
  openings,
  selectedOpeningId,
  favorites,
  progressByOpening,
  onSelectOpening,
  onToggleFavorite,
  onCloseMobile,
}) => {
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyCoached, setOnlyCoached] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<
    OpeningDifficulty | 'All'
  >('All');
  const [limit, setLimit] = useState(80);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return openings.filter((op) => {
      if (onlyFavorites && !favorites.includes(op.id)) return false;
      if (onlyCoached && !op.isCurated) return false;
      if (difficultyFilter !== 'All' && op.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) {
        // When browsing with no search query, default to curated openings + top ECO entries up to limit
        return true;
      }
      return (
        op.name.toLowerCase().includes(q) ||
        (op.plainSubtitle?.toLowerCase().includes(q) ?? false) ||
        op.eco.toLowerCase().includes(q) ||
        op.movesSan.join(' ').toLowerCase().includes(q)
      );
    });
  }, [openings, query, onlyFavorites, onlyCoached, difficultyFilter, favorites]);

  const visibleSlice = useMemo(
    () => filtered.slice(0, limit),
    [filtered, limit]
  );

  const grouped = useMemo(() => {
    const map = new Map<OpeningCategory, OpeningEntry[]>();
    for (const cat of CATEGORIES) map.set(cat, []);
    for (const op of visibleSlice) {
      const bucket = map.get(op.category) ?? [];
      bucket.push(op);
      map.set(op.category, bucket);
    }
    return map;
  }, [visibleSlice]);

  return (
    <aside
      aria-label="Opening repertoire list"
      className="flex h-full min-h-0 flex-col bg-slate-900/95 text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold tracking-tight">Openings</h2>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-400">
            {filtered.length.toLocaleString()}
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close openings drawer"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="space-y-2 border-b border-slate-800 p-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="opening-search" className="visually-hidden">
            Search openings by name, ECO code, or moves
          </label>
          <input
            id="opening-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(80);
            }}
            placeholder="Search 3,800+ openings, ECO, or 1.e4..."
            className="w-full rounded-lg border border-slate-700/80 bg-slate-950/70 py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            aria-pressed={onlyFavorites}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
              onlyFavorites
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-slate-700/70 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Star
              className={`h-3 w-3 ${onlyFavorites ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            Favorites
          </button>

          <button
            type="button"
            onClick={() => setOnlyCoached((v) => !v)}
            aria-pressed={onlyCoached}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
              onlyCoached
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                : 'border-slate-700/70 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Guided (32)
          </button>

          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(
            (lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficultyFilter(lvl)}
                aria-pressed={difficultyFilter === lvl}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                  difficultyFilter === lvl
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700/70 bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            )
          )}
        </div>
      </div>

      {/* Scrollable grouped list */}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {visibleSlice.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No openings match your filter.
          </div>
        ) : (
          <>
            {CATEGORIES.map((category) => {
              const items = grouped.get(category) ?? [];
              if (items.length === 0) return null;
              return (
                <section key={category} className="mb-3">
                  <h3 className="sticky top-0 z-10 bg-slate-900/95 px-2 py-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase backdrop-blur-xs">
                    {category} ({items.length})
                  </h3>
                  <ul className="mt-1 space-y-1">
                    {items.map((op) => {
                      const isSelected = op.id === selectedOpeningId;
                      const isFav = favorites.includes(op.id);
                      const mastery =
                        progressByOpening[op.id]?.masteryPct ?? 0;

                      return (
                        <li key={op.id} className="group relative">
                          <div
                            className={`flex items-start gap-2 rounded-lg border p-2.5 transition ${
                              isSelected
                                ? 'border-emerald-500/60 bg-emerald-500/10'
                                : 'border-transparent bg-slate-800/40 hover:border-slate-700 hover:bg-slate-800/80'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectOpening(op);
                                onCloseMobile?.();
                              }}
                              className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-emerald-400"
                            >
                              {/* Plain-language subtitle first, formal name & ECO secondary */}
                              <div className="text-xs font-semibold text-slate-100">
                                {op.name}
                              </div>
                              {op.plainSubtitle && (
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                                  {op.plainSubtitle}
                                </p>
                              )}

                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                                  {op.eco}
                                </span>
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${DIFFICULTY_STYLES[op.difficulty]}`}
                                >
                                  {op.difficulty}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {op.recommendedSide === 'w' ? 'White' : 'Black'}
                                </span>
                                {op.isCurated && (
                                  <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">
                                    Coached
                                  </span>
                                )}
                              </div>

                              {mastery > 0 && (
                                <div className="mt-1.5 flex items-center gap-2">
                                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-700">
                                    <div
                                      className="h-full rounded-full bg-emerald-400 transition-all"
                                      style={{ width: `${mastery}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] font-medium text-emerald-400">
                                    {Math.round(mastery)}%
                                  </span>
                                </div>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleFavorite(op.id)}
                              aria-label={
                                isFav
                                  ? `Remove ${op.name} from favorites`
                                  : `Add ${op.name} to favorites`
                              }
                              aria-pressed={isFav}
                              className="shrink-0 rounded-md p-1 text-slate-500 transition hover:bg-slate-700/60 hover:text-amber-400"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  isFav
                                    ? 'fill-amber-400 text-amber-400'
                                    : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}

            {filtered.length > visibleSlice.length && (
              <div className="p-2 text-center">
                <button
                  type="button"
                  onClick={() => setLimit((l) => l + 80)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/80 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Show more ({filtered.length - visibleSlice.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
