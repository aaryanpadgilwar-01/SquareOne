import { ExplorerMoveStat, PositionStats } from '../types/chess';

const CACHE_KEY = 'squareone_explorer_cache_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 120;

interface CachedEntry {
  stats: PositionStats;
  savedAt: number;
}

let rateLimitUntil = 0;

function loadCache(): Record<string, CachedEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedEntry>;
  } catch {
    return {};
  }
}

function saveCache(cache: Record<string, CachedEntry>): void {
  if (typeof window === 'undefined') return;
  try {
    const entries = Object.entries(cache);
    if (entries.length > MAX_CACHE_ENTRIES) {
      entries.sort((a, b) => b[1].savedAt - a[1].savedAt);
      const trimmed = Object.fromEntries(entries.slice(0, MAX_CACHE_ENTRIES));
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(trimmed));
    } else {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    }
  } catch {
    // Ignore storage quota issues
  }
}

function normalizeFenKey(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}

export async function fetchLichessExplorerStats(
  fen: string
): Promise<PositionStats | null> {
  const key = normalizeFenKey(fen);
  const cache = loadCache();
  const hit = cache[key];
  if (hit && Date.now() - hit.savedAt < CACHE_TTL_MS) {
    return hit.stats;
  }

  if (Date.now() < rateLimitUntil) {
    return hit?.stats ?? null;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);

  try {
    const params = new URLSearchParams({
      fen,
      ratings: '1600,1800,2000,2200,2500',
      speeds: 'blitz,rapid,classical',
      moves: '8',
    });

    const res = await fetch(
      `https://explorer.lichess.ovh/lichess?${params.toString()}`,
      { signal: controller.signal }
    );

    if (res.status === 429) {
      rateLimitUntil = Date.now() + 60_000;
      return hit?.stats ?? null;
    }

    if (!res.ok) {
      return hit?.stats ?? null;
    }

    const data = (await res.json()) as {
      white?: number;
      draws?: number;
      black?: number;
      moves?: Array<{
        uci: string;
        san: string;
        white: number;
        draws: number;
        black: number;
        averageRating?: number;
      }>;
    };

    const white = data.white ?? 0;
    const draws = data.draws ?? 0;
    const black = data.black ?? 0;
    const totalGames = white + draws + black;

    if (totalGames === 0) {
      return hit?.stats ?? null;
    }

    const topMoves: ExplorerMoveStat[] = (data.moves ?? []).map((m) => ({
      uci: m.uci,
      san: m.san,
      white: m.white,
      draws: m.draws,
      black: m.black,
      averageRating: m.averageRating,
    }));

    const stats: PositionStats = {
      white,
      draws,
      black,
      totalGames,
      source: 'lichess',
      topMoves,
    };

    cache[key] = { stats, savedAt: Date.now() };
    saveCache(cache);
    return stats;
  } catch {
    return hit?.stats ?? null;
  } finally {
    window.clearTimeout(timeout);
  }
}
