import { describe, expect, it } from 'vitest';
import {
  centipawnsToWinPct,
  classifyMove,
  evalToWinPctWhite,
  normalizeScoreToWhite,
} from '../src/engine/evalMath';

describe('evalMath & move classification', () => {
  it('converts 0 cp to 50% win probability', () => {
    expect(centipawnsToWinPct(0)).toBeCloseTo(50, 4);
  });

  it('converts positive and negative centipawns symmetrically', () => {
    const pos = centipawnsToWinPct(150);
    const neg = centipawnsToWinPct(-150);
    expect(pos).toBeGreaterThan(60);
    expect(pos + neg).toBeCloseTo(100, 4);
  });

  it('handles mate scores in evalToWinPctWhite', () => {
    expect(evalToWinPctWhite(undefined, 3)).toBeGreaterThan(95);
    expect(evalToWinPctWhite(undefined, -2)).toBeLessThan(5);
  });

  it('normalizes scores from side-to-move POV to White POV', () => {
    expect(normalizeScoreToWhite('w', 120, undefined)).toEqual({
      scoreCp: 120,
      scoreMate: undefined,
    });
    expect(normalizeScoreToWhite('b', 120, undefined)).toEqual({
      scoreCp: -120,
      scoreMate: undefined,
    });
  });

  it('classifies book moves as book regardless of eval', () => {
    expect(
      classifyMove({
        isBookMove: true,
        moverColor: 'w',
        evalBeforeCpWhite: 20,
        evalAfterCpWhite: 10,
      })
    ).toBe('book');
  });

  it('classifies solid moves as good', () => {
    expect(
      classifyMove({
        isBookMove: false,
        moverColor: 'w',
        evalBeforeCpWhite: 30,
        evalAfterCpWhite: 15,
      })
    ).toBe('good');
  });

  it('classifies moderate eval drop as inaccuracy', () => {
    expect(
      classifyMove({
        isBookMove: false,
        moverColor: 'w',
        evalBeforeCpWhite: 50,
        evalAfterCpWhite: -25,
      })
    ).toBe('inaccuracy');
  });

  it('classifies significant eval drop as mistake', () => {
    expect(
      classifyMove({
        isBookMove: false,
        moverColor: 'b',
        evalBeforeCpWhite: -20,
        evalAfterCpWhite: 130,
      })
    ).toBe('mistake');
  });

  it('classifies severe eval drop or walking into mate as blunder', () => {
    expect(
      classifyMove({
        isBookMove: false,
        moverColor: 'w',
        evalBeforeCpWhite: 50,
        evalAfterCpWhite: -280,
      })
    ).toBe('blunder');

    expect(
      classifyMove({
        isBookMove: false,
        moverColor: 'w',
        evalBeforeCpWhite: 10,
        evalAfterMateWhite: -2,
      })
    ).toBe('blunder');
  });
});
