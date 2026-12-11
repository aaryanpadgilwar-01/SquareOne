import { MoveClassification } from '../types/chess';

/**
 * Standard Lichess logistic formula converting White centipawn advantage
 * into White's expected win percentage [0, 100].
 * Formula: 50 + 50 * (2 / (1 + exp(-0.00368208 * cp)) - 1)
 */
export function centipawnsToWinPct(cp: number): number {
  const clamped = Math.max(-2000, Math.min(2000, cp));
  const raw = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  return Math.max(0, Math.min(100, raw));
}

export function mateToWinPct(mateIn: number): number {
  if (mateIn > 0) return 99.5;
  if (mateIn < 0) return 0.5;
  return 50;
}

export function evalToWinPctWhite(scoreCp?: number, scoreMate?: number): number {
  if (scoreMate !== undefined) {
    return mateToWinPct(scoreMate);
  }
  if (scoreCp !== undefined) {
    return centipawnsToWinPct(scoreCp);
  }
  return 50;
}

/**
 * Normalize an engine score (reported from side-to-move POV) to White's POV.
 */
export function normalizeScoreToWhite(
  sideToMove: 'w' | 'b',
  scoreCp?: number,
  scoreMate?: number
): { scoreCp?: number; scoreMate?: number } {
  const sign = sideToMove === 'w' ? 1 : -1;
  return {
    scoreCp: scoreCp !== undefined ? scoreCp * sign : undefined,
    scoreMate: scoreMate !== undefined ? scoreMate * sign : undefined,
  };
}

/**
 * Classify a player's move using opening-book status and win-probability / centipawn loss.
 * All scores passed here should be from White's POV; `moverColor` adjusts perspective.
 */
export function classifyMove(params: {
  isBookMove: boolean;
  moverColor: 'w' | 'b';
  evalBeforeCpWhite?: number;
  evalBeforeMateWhite?: number;
  evalAfterCpWhite?: number;
  evalAfterMateWhite?: number;
}): MoveClassification {
  const {
    isBookMove,
    moverColor,
    evalBeforeCpWhite,
    evalBeforeMateWhite,
    evalAfterCpWhite,
    evalAfterMateWhite,
  } = params;

  if (isBookMove) {
    return 'book';
  }

  const winBeforeWhite = evalToWinPctWhite(
    evalBeforeCpWhite,
    evalBeforeMateWhite
  );
  const winAfterWhite = evalToWinPctWhite(
    evalAfterCpWhite,
    evalAfterMateWhite
  );

  const winBeforeMover =
    moverColor === 'w' ? winBeforeWhite : 100 - winBeforeWhite;
  const winAfterMover =
    moverColor === 'w' ? winAfterWhite : 100 - winAfterWhite;

  const winDrop = Math.max(0, winBeforeMover - winAfterMover);

  // Also check raw centipawn drop when neither side has mate
  let cpDrop = 0;
  if (
    evalBeforeCpWhite !== undefined &&
    evalAfterCpWhite !== undefined &&
    evalBeforeMateWhite === undefined &&
    evalAfterMateWhite === undefined
  ) {
    const beforeMover =
      moverColor === 'w' ? evalBeforeCpWhite : -evalBeforeCpWhite;
    const afterMover =
      moverColor === 'w' ? evalAfterCpWhite : -evalAfterCpWhite;
    cpDrop = Math.max(0, beforeMover - afterMover);
  }

  // Blunder: walked into forced mate or massive win% drop (>= 20% or >= 250cp)
  const walkedIntoMate =
    evalAfterMateWhite !== undefined &&
    ((moverColor === 'w' && evalAfterMateWhite < 0) ||
      (moverColor === 'b' && evalAfterMateWhite > 0)) &&
    evalBeforeMateWhite === undefined;

  if (walkedIntoMate || winDrop >= 20 || cpDrop >= 250) {
    return 'blunder';
  }
  if (winDrop >= 10 || cpDrop >= 120) {
    return 'mistake';
  }
  if (winDrop >= 5 || cpDrop >= 60) {
    return 'inaccuracy';
  }
  return 'good';
}
