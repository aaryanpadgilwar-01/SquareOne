import { Chess } from 'chess.js';
import ecoBookRaw from '../data/eco-book.json';
import ecoRaw from '../data/eco-openings.json';
import { CURATED_OPENINGS } from '../data/curatedOpenings';
import {
  OpeningCase,
  OpeningCategory,
  OpeningDifficulty,
  OpeningEntry,
  PlayerColor,
  SkillCopy,
} from '../types/chess';
import { fetchLichessExplorerStats } from './explorerClient';

interface CompactEcoRow {
  e: string; // eco
  n: string; // name
  m: string[]; // movesSan
  f: string; // normalized epd
}

const ECO_ROWS = ecoRaw as CompactEcoRow[];

export function normalizeEpd(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}

function inferCategory(name: string, movesSan: string[]): OpeningCategory {
  const lower = name.toLowerCase();
  if (lower.includes('gambit') || lower.includes('countergambit')) {
    return 'Gambits';
  }
  const first = movesSan[0];
  if (
    lower.includes('defense') ||
    lower.includes('defence') ||
    lower.includes('sicilian') ||
    lower.includes('french') ||
    lower.includes('caro-kann') ||
    lower.includes('indian') ||
    lower.includes('pirc') ||
    lower.includes('scandinavian') ||
    lower.includes('alekhine') ||
    lower.includes('philidor') ||
    lower.includes('petroff')
  ) {
    return 'Defenses';
  }
  if (first === 'e4') return '1.e4 Openings';
  if (first === 'd4') return '1.d4 Openings';
  return 'Flank Openings';
}

function inferSide(
  category: OpeningCategory,
  movesSan: string[]
): PlayerColor {
  if (category === 'Defenses') return 'b';
  if (movesSan.length % 2 === 0 && movesSan.length >= 2) {
    // Even number of moves often defines a Black reply unless White system
    return movesSan[0] === 'e4' || movesSan[0] === 'd4' ? 'w' : 'w';
  }
  return 'w';
}

function inferDifficulty(eco: string, movesSan: number): OpeningDifficulty {
  if (movesSan <= 4 && (eco.startsWith('C4') || eco.startsWith('C5') || eco.startsWith('D0'))) {
    return 'Beginner';
  }
  if (eco.startsWith('E') || eco.startsWith('B9') || movesSan >= 10) {
    return 'Advanced';
  }
  return 'Intermediate';
}

function plainSubtitleForEco(name: string, movesSan: string[]): string {
  const first = movesSan[0] ?? 'e4';
  if (name.toLowerCase().includes('gambit')) {
    return `Active pawn sacrifice starting with 1.${first}`;
  }
  if (name.toLowerCase().includes('defense') || name.toLowerCase().includes('defence')) {
    return `Black setup responding to 1.${first}`;
  }
  return `Opening line starting with 1.${first}`;
}

function slugifyEco(eco: string, name: string, index: number): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `${eco.toLowerCase()}-${base}-${index}`;
}

// Build unified catalog: Curated openings first, then remaining ECO entries deduplicated by move sequence
const curatedMovesKeySet = new Set(
  CURATED_OPENINGS.map((op) => op.movesSan.join(' '))
);

const curatedWithEpd: OpeningEntry[] = CURATED_OPENINGS.map((op) => {
  const c = new Chess();
  for (const san of op.movesSan) {
    try {
      c.move(san);
    } catch {
      break;
    }
  }
  return {
    ...op,
    epd: normalizeEpd(c.fen()),
  };
});

const ecoEntries: OpeningEntry[] = [];
const seenMoveKeys = new Set<string>(curatedMovesKeySet);

for (let i = 0; i < ECO_ROWS.length; i++) {
  const row = ECO_ROWS[i];
  const moveKey = row.m.join(' ');
  if (seenMoveKeys.has(moveKey)) continue;
  seenMoveKeys.add(moveKey);

  const category = inferCategory(row.n, row.m);
  ecoEntries.push({
    id: slugifyEco(row.e, row.n, i),
    eco: row.e,
    name: row.n,
    plainSubtitle: plainSubtitleForEco(row.n, row.m),
    category,
    difficulty: inferDifficulty(row.e, row.m.length),
    recommendedSide: inferSide(category, row.m),
    movesSan: row.m,
    epd: row.f,
    summary: `${row.n} (${row.e}): ${row.m.slice(0, 6).join(' ')}${row.m.length > 6 ? ' ...' : ''}`,
    isCurated: false,
  });
}

export const ALL_OPENINGS: OpeningEntry[] = [
  ...curatedWithEpd,
  ...ecoEntries,
];

// Fast EPD -> Opening lookup (for transposition-aware opening detection)
const epdIndex = new Map<string, OpeningEntry>();
for (const op of ALL_OPENINGS) {
  if (op.epd && !epdIndex.has(op.epd)) {
    epdIndex.set(op.epd, op);
  }
}

// Prefix map: normalized EPD -> set of legal book next SAN moves from the full ECO dataset
const bookNextMovesByEpd = new Map<string, Set<string>>();

function ensureBookIndexBuilt() {
  if (bookNextMovesByEpd.size > 0) return;

  const bookObj = ecoBookRaw as Record<string, string[]>;
  for (const [epd, moves] of Object.entries(bookObj)) {
    bookNextMovesByEpd.set(epd, new Set(moves));
  }

  const startChess = new Chess();
  const addEdge = (epd: string, san: string) => {
    let set = bookNextMovesByEpd.get(epd);
    if (!set) {
      set = new Set();
      bookNextMovesByEpd.set(epd, set);
    }
    set.add(san);
  };

  for (const op of curatedWithEpd) {
    const c = new Chess();
    let prevEpd = normalizeEpd(startChess.fen());
    for (const san of op.movesSan) {
      addEdge(prevEpd, san);
      try {
        c.move(san);
        prevEpd = normalizeEpd(c.fen());
      } catch {
        break;
      }
    }
    for (const cs of op.cases ?? []) {
      const cc = new Chess();
      let cPrev = normalizeEpd(startChess.fen());
      for (const san of cs.movesSan) {
        addEdge(cPrev, san);
        try {
          cc.move(san);
          cPrev = normalizeEpd(cc.fen());
        } catch {
          break;
        }
      }
    }
  }
}

export function isBookMoveInPosition(fenBefore: string, moveSan: string): boolean {
  ensureBookIndexBuilt();
  const epd = normalizeEpd(fenBefore);
  const nextMoves = bookNextMovesByEpd.get(epd);
  return nextMoves ? nextMoves.has(moveSan) : false;
}

export function getBookNextMoves(fen: string): string[] {
  ensureBookIndexBuilt();
  const epd = normalizeEpd(fen);
  return Array.from(bookNextMovesByEpd.get(epd) ?? []);
}

export function matchOpeningByFen(fen: string): OpeningEntry | null {
  const epd = normalizeEpd(fen);
  return epdIndex.get(epd) ?? null;
}

/**
 * Finds the deepest matching opening along a move history (handles transpositions via EPD
 * as well as direct move prefix matches).
 */
export function matchOpeningByMoves(movesSan: string[]): OpeningEntry | null {
  if (movesSan.length === 0) return null;

  const chess = new Chess();
  let deepest: OpeningEntry | null = null;

  for (const san of movesSan) {
    try {
      chess.move(san);
    } catch {
      break;
    }
    const epdMatch = epdIndex.get(normalizeEpd(chess.fen()));
    if (epdMatch) {
      deepest = epdMatch;
    }
  }

  return deepest;
}

function makeSkillCopy(text: string): SkillCopy {
  return { beginner: text, intermediate: text, advanced: text };
}

/**
 * Generates up to 6-8 Cases for any opening (curated or ECO), using curated trees first
 * or Lichess Opening Explorer popularity + ECO continuations with offline fallback.
 */
export async function resolveCasesForOpening(
  opening: OpeningEntry
): Promise<OpeningCase[]> {
  if (opening.cases && opening.cases.length > 0) {
    return opening.cases;
  }

  // Compute position at the end of the base opening line
  const chess = new Chess();
  const validBase: string[] = [];
  for (const san of opening.movesSan) {
    try {
      chess.move(san);
      validBase.push(san);
    } catch {
      break;
    }
  }

  const branchFen = chess.fen();
  const cases: OpeningCase[] = [];

  // Try Lichess Explorer API for real popularity ordering at the branch position
  const explorer = await fetchLichessExplorerStats(branchFen);
  if (explorer && explorer.topMoves.length > 0 && explorer.totalGames > 0) {
    const candidateMoves = explorer.topMoves.slice(0, 6);
    const totalShown = candidateMoves.reduce(
      (acc, m) => acc + m.white + m.draws + m.black,
      0
    );

    candidateMoves.forEach((m, idx) => {
      const games = m.white + m.draws + m.black;
      const pct = Math.max(
        1,
        Math.round((games / Math.max(1, totalShown)) * 100)
      );
      const isRare = idx >= 4 || pct < 7;
      const popularityLabel =
        idx === 0
          ? 'Most common'
          : idx === 1
            ? 'Popular'
            : isRare
              ? 'Rare'
              : 'Common';

      // Build 1-2 continuation plies using ECO book or legal reply
      const sim = new Chess(branchFen);
      const seq = [...validBase];
      try {
        sim.move(m.san);
        seq.push(m.san);
        const followBooks = getBookNextMoves(sim.fen());
        if (followBooks[0]) {
          sim.move(followBooks[0]);
          seq.push(followBooks[0]);
        }
      } catch {
        // Ignore invalid branch
      }

      cases.push({
        id: `${opening.id}-case-${idx + 1}`,
        caseNumber: idx + 1,
        title: `Line ${idx + 1}: ${m.san} (${pct}%)`,
        popularityLabel,
        popularityPct: pct,
        isRare,
        introSpoken: makeSkillCopy(
          `Case ${idx + 1}: After ${validBase.join(' ')}, look out for ${m.san}. Let us walk through the right response.`
        ),
        opponentIdea: makeSkillCopy(
          `${m.san} appears in roughly ${pct}% of games from this position.`
        ),
        movesSan: seq,
        stepNotes: {},
      });
    });
  }

  // Fallback to ECO child lines + base sequence if Explorer returned nothing / offline
  if (cases.length === 0) {
    const bookContinuations = getBookNextMoves(branchFen).slice(0, 5);
    if (bookContinuations.length > 0) {
      bookContinuations.forEach((san, idx) => {
        const sim = new Chess(branchFen);
        const seq = [...validBase];
        try {
          sim.move(san);
          seq.push(san);
          const second = getBookNextMoves(sim.fen())[0];
          if (second) {
            sim.move(second);
            seq.push(second);
          }
        } catch {
          // Ignore
        }
        cases.push({
          id: `${opening.id}-eco-case-${idx + 1}`,
          caseNumber: idx + 1,
          title: `Continuation ${idx + 1}: ${san}`,
          popularityLabel: idx === 0 ? 'Main line' : idx >= 3 ? 'Rare' : 'Common',
          isRare: idx >= 3,
          introSpoken: makeSkillCopy(
            `Case ${idx + 1}: Exploring the ${san} continuation in the ${opening.name}.`
          ),
          opponentIdea: makeSkillCopy(
            `A recognized opening-book continuation after ${validBase.slice(-1)[0] ?? 'the start'}.`
          ),
          movesSan: seq,
          stepNotes: {},
        });
      });
    } else {
      cases.push({
        id: `${opening.id}-base-case`,
        caseNumber: 1,
        title: `Main Line (${opening.movesSan.length} moves)`,
        popularityLabel: 'Main line',
        introSpoken: makeSkillCopy(
          `Case 1: Let us walk through the main moves of the ${opening.name}.`
        ),
        opponentIdea: makeSkillCopy(opening.summary),
        movesSan: validBase,
        stepNotes: {},
      });
    }
  }

  return cases;
}
