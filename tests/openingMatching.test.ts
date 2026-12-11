import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import {
  ALL_OPENINGS,
  getBookNextMoves,
  isBookMoveInPosition,
  matchOpeningByFen,
  matchOpeningByMoves,
} from '../src/openings/openingService';

describe('opening matching & ECO dataset', () => {
  it('bundles 30+ curated openings and 3,000+ Lichess ECO openings', () => {
    const curatedCount = ALL_OPENINGS.filter((o) => o.isCurated).length;
    expect(curatedCount).toBeGreaterThanOrEqual(30);
    expect(ALL_OPENINGS.length).toBeGreaterThan(3000);
  });

  it('matches Italian Game by move sequence', () => {
    const match = matchOpeningByMoves(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']);
    expect(match).not.toBeNull();
    expect(match?.eco).toBe('C50');
    expect(match?.name.toLowerCase()).toContain('italian');
  });

  it('recognizes transpositions via normalized EPD / FEN', () => {
    // 1.d4 Nf6 2.c4 e6 3.g3 d5 4.Bg2 transposes to Catalan Opening (E00)
    const chess = new Chess();
    for (const san of ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2']) {
      chess.move(san);
    }
    const match = matchOpeningByFen(chess.fen());
    expect(match).not.toBeNull();
    expect(match?.name.toLowerCase()).toContain('catalan');
  });

  it('validates opening book moves at starting position and after 1.e4', () => {
    const startFen = new Chess().fen();
    expect(isBookMoveInPosition(startFen, 'e4')).toBe(true);
    expect(isBookMoveInPosition(startFen, 'd4')).toBe(true);

    const afterE4 = new Chess();
    afterE4.move('e4');
    const replies = getBookNextMoves(afterE4.fen());
    expect(replies).toContain('e5');
    expect(replies).toContain('c5');
    expect(replies).toContain('c6');
  });
});
