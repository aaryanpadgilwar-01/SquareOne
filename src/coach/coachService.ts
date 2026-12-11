import { Chess } from 'chess.js';
import { classifyMove } from '../engine/evalMath';
import {
  EngineEvaluation,
  MoveClassification,
  MoveRecord,
  OpeningCase,
  OpeningEntry,
  PlayerColor,
  SkillLevel,
} from '../types/chess';
import { detectGameStyle } from './gameStyle';

export interface CoachSpokenOutput {
  caption: string;
  explainMore?: string;
  opponentPlan?: string;
  classification?: MoveClassification;
  suggestedMove?: { san: string; from: string; to: string };
}

export interface CoachProvider {
  getPreMovePrompt(params: {
    opening: OpeningEntry;
    activeCase: OpeningCase;
    plyIndex: number;
    expectedSan: string;
    fen: string;
    skillLevel: SkillLevel;
  }): CoachSpokenOutput;

  getOpponentMoveNarration(params: {
    activeCase: OpeningCase;
    plyIndex: number;
    playedSan: string;
    skillLevel: SkillLevel;
    opponentColor: PlayerColor;
  }): CoachSpokenOutput;

  getUserMoveReaction(params: {
    playedSan: string;
    expectedSan?: string;
    fenBefore: string;
    fenAfter: string;
    moverColor: PlayerColor;
    isBookMove: boolean;
    evalBefore?: EngineEvaluation | null;
    evalAfter?: EngineEvaluation | null;
    activeCase?: OpeningCase | null;
    plyIndex?: number;
    skillLevel: SkillLevel;
    mode: 'learn' | 'practice' | 'think-freely' | 'free-play';
  }): CoachSpokenOutput;

  getPositionIdeaAnswer(params: {
    fen: string;
    moves: MoveRecord[];
    evaluation: EngineEvaluation | null;
    opening: OpeningEntry | null;
    skillLevel: SkillLevel;
  }): CoachSpokenOutput;

  evaluateOpponentPrediction(params: {
    predictedSan: string;
    actualBestSan?: string;
    caseReplySan?: string;
    evaluation: EngineEvaluation | null;
    skillLevel: SkillLevel;
  }): { isAccurate: boolean; caption: string };
}

const PIECE_FULL: Record<string, string> = {
  N: 'knight',
  B: 'bishop',
  R: 'rook',
  Q: 'queen',
  K: 'king',
};

export function sanToFriendlyPhrase(san: string): string {
  const clean = san.replace(/[+#]/g, '');
  if (clean === 'O-O') return 'castle kingside';
  if (clean === 'O-O-O') return 'castle queenside';
  const match = /^([NBRQK])?([a-h]?[1-8]?)(x?)([a-h][1-8])(=[NBRQ])?$/.exec(clean);
  if (!match) return san;
  const [, pieceLetter, , cap, target, promo] = match;
  const piece = pieceLetter ? PIECE_FULL[pieceLetter] : 'pawn';
  const verb = cap ? 'captures on' : 'to';
  const promoText = promo ? ` promoting to ${PIECE_FULL[promo[1]]}` : '';
  return `${piece} ${verb} ${target}${promoText}`;
}

export function resolveMoveSquares(
  fen: string,
  san: string
): { san: string; from: string; to: string } | undefined {
  try {
    const chess = new Chess(fen);
    const m = chess.move(san);
    if (!m) return undefined;
    return { san: m.san, from: m.from, to: m.to };
  } catch {
    return undefined;
  }
}

function autoExplainPrinciple(
  san: string,
  fenBefore: string,
  skillLevel: SkillLevel
): { caption: string; explainMore: string } {
  const friendly = sanToFriendlyPhrase(san);
  const clean = san.replace(/[+#]/g, '');

  if (clean === 'O-O' || clean === 'O-O-O') {
    return {
      caption: `Now ${friendly}. Think about it this way: tucking your king into safety brings your rook into the game too.`,
      explainMore:
        skillLevel === 'advanced'
          ? 'Castling connects your rooks and removes the king from central tactical files before pawn breaks begin.'
          : 'Castling moves your king behind a shield of pawns and activates your rook toward the middle.',
    };
  }

  if (/^[de][45]$/.test(clean) || /^c[45]$/.test(clean)) {
    return {
      caption: `Now play ${friendly}. It fights for control of the center and opens lines for your bishops.`,
      explainMore:
        skillLevel === 'beginner'
          ? 'Controlling the four central squares gives your pieces more room to move and stops your opponent from taking over.'
          : 'Central pawns stake space and define the pawn structure for both sides.',
    };
  }

  if (clean.startsWith('N') || clean.startsWith('B')) {
    const sq = clean.slice(-2);
    return {
      caption: `Now play ${friendly}. Bringing minor pieces toward active central squares helps you control key territory.`,
      explainMore:
        skillLevel === 'advanced'
          ? `Developing to ${sq} increases central influence and prepares rapid kingside coordination.`
          : `Developing pieces early gets your army off the back rank so they can work together.`,
    };
  }

  const chess = new Chess(fenBefore);
  let isCapture = false;
  try {
    const m = chess.move(san);
    isCapture = Boolean(m?.captured);
  } catch {
    isCapture = false;
  }

  if (isCapture) {
    return {
      caption: `Now play ${friendly}. This wins material or clears an important central line for your pieces.`,
      explainMore:
        'Capturing here improves your piece coordination and prevents your opponent from stabilizing.',
    };
  }

  return {
    caption: `Now play ${friendly}. This supports your setup and keeps your pieces working together.`,
    explainMore:
      'Solid opening development focuses on central control, piece activity, and king safety.',
  };
}

class StructuredCoachProvider implements CoachProvider {
  public getPreMovePrompt(params: {
    opening: OpeningEntry;
    activeCase: OpeningCase;
    plyIndex: number;
    expectedSan: string;
    fen: string;
    skillLevel: SkillLevel;
  }): CoachSpokenOutput {
    const { activeCase, plyIndex, expectedSan, fen, skillLevel } = params;
    const note = activeCase.stepNotes[plyIndex];
    const suggestedMove = resolveMoveSquares(fen, expectedSan);

    if (note) {
      return {
        caption: note.spoken[skillLevel],
        explainMore: note.explainMore[skillLevel],
        opponentPlan: note.opponentPlan?.[skillLevel],
        suggestedMove,
      };
    }

    const generated = autoExplainPrinciple(expectedSan, fen, skillLevel);
    return {
      caption: generated.caption,
      explainMore: generated.explainMore,
      suggestedMove,
    };
  }

  public getOpponentMoveNarration(params: {
    activeCase: OpeningCase;
    plyIndex: number;
    playedSan: string;
    skillLevel: SkillLevel;
    opponentColor: PlayerColor;
  }): CoachSpokenOutput {
    const { activeCase, plyIndex, playedSan, opponentColor } = params;
    const sideLabel = opponentColor === 'w' ? 'White' : 'Black';
    const friendly = sanToFriendlyPhrase(playedSan);

    // Check if the previous step had an opponentPlan note
    const prevPlan = activeCase.stepNotes[plyIndex - 1]?.opponentPlan?.[
      params.skillLevel
    ];

    const reason =
      prevPlan ??
      (plyIndex <= 3
        ? `fighting for central presence.`
        : `continuing ${activeCase.title.split('(')[0].trim().toLowerCase()}.`);

    return {
      caption: `${sideLabel} played ${friendly}. ${prevPlan ? prevPlan : `They are ${reason}`}`,
    };
  }

  public getUserMoveReaction(params: {
    playedSan: string;
    expectedSan?: string;
    fenBefore: string;
    fenAfter: string;
    moverColor: PlayerColor;
    isBookMove: boolean;
    evalBefore?: EngineEvaluation | null;
    evalAfter?: EngineEvaluation | null;
    activeCase?: OpeningCase | null;
    plyIndex?: number;
    skillLevel: SkillLevel;
    mode: 'learn' | 'practice' | 'think-freely' | 'free-play';
  }): CoachSpokenOutput {
    const {
      playedSan,
      expectedSan,
      fenBefore,
      fenAfter,
      moverColor,
      isBookMove,
      evalBefore,
      evalAfter,
      activeCase,
      plyIndex,
      skillLevel,
      mode,
    } = params;

    // In Learn / Practice mode when following a specific case move
    if ((mode === 'learn' || mode === 'practice') && expectedSan) {
      if (playedSan === expectedSan) {
        const note =
          activeCase && plyIndex !== undefined
            ? activeCase.stepNotes[plyIndex]
            : undefined;
        const praisePool = [
          'Nice move!',
          'Spot on!',
          'Well played!',
          'Great choice!',
        ];
        const praise = praisePool[(plyIndex ?? 0) % praisePool.length];
        const why =
          note?.explainMore[skillLevel] ??
          `Your ${sanToFriendlyPhrase(playedSan)} fits the opening plan cleanly.`;
        return {
          classification: 'book',
          caption: `${praise} ${why}`,
          opponentPlan: note?.opponentPlan?.[skillLevel],
        };
      }

      const expectedFriendly = sanToFriendlyPhrase(expectedSan);
      const suggestedMove = resolveMoveSquares(fenBefore, expectedSan);
      const note =
        activeCase && plyIndex !== undefined
          ? activeCase.stepNotes[plyIndex]
          : undefined;
      const reason =
        note?.spoken[skillLevel] ??
        `It keeps your pieces coordinated and follows the main idea.`;

      return {
        classification: 'mistake',
        caption: `Not this one. Play ${expectedFriendly} instead. ${reason}`,
        explainMore: note?.explainMore[skillLevel],
        suggestedMove,
      };
    }

    // Open modes (Think Freely / Free Play): classify with opening book + engine eval delta
    const bestBeforeUci = evalBefore?.bestMoveUci;
    const bestBeforeSan = evalBefore?.lines[0]?.pvSan[0];
    const primaryBefore = evalBefore?.lines[0];
    const primaryAfter = evalAfter?.lines[0];

    const classification = classifyMove({
      isBookMove,
      moverColor,
      evalBeforeCpWhite: primaryBefore?.scoreCp,
      evalBeforeMateWhite: primaryBefore?.scoreMate,
      evalAfterCpWhite: primaryAfter?.scoreCp,
      evalAfterMateWhite: primaryAfter?.scoreMate,
    });

    const friendlyPlayed = sanToFriendlyPhrase(playedSan);
    const suggestedMove = bestBeforeSan
      ? resolveMoveSquares(fenBefore, bestBeforeSan)
      : undefined;
    const style = detectGameStyle([], fenAfter);

    const oppBestSan = evalAfter?.lines[0]?.pvSan[0];
    const oppPlan = oppBestSan
      ? `Watch out for ${sanToFriendlyPhrase(oppBestSan)} next.`
      : undefined;

    if (classification === 'book') {
      return {
        classification,
        caption: `Book move! Playing ${friendlyPlayed} follows well-known opening theory.`,
        opponentPlan: oppPlan,
      };
    }

    if (classification === 'good') {
      const topPick =
        bestBeforeUci && bestBeforeSan === playedSan
          ? 'That is the engine’s top choice.'
          : 'A solid, healthy move.';
      return {
        classification,
        caption: `Good move! ${friendlyPlayed}. ${topPick}`,
        opponentPlan: oppPlan,
      };
    }

    if (classification === 'inaccuracy') {
      return {
        classification,
        caption: `A slight slip with ${friendlyPlayed}. ${
          bestBeforeSan
            ? `${sanToFriendlyPhrase(bestBeforeSan)} keeps a cleaner edge.`
            : 'Look for a more active square.'
        }`,
        explainMore: `In chess terms this is an inaccuracy — playable, though ${
          bestBeforeSan ?? 'another option'
        } gives stronger coordination. Current style: ${style.styleName}.`,
        opponentPlan: oppPlan,
        suggestedMove,
      };
    }

    if (classification === 'mistake') {
      return {
        classification,
        caption: `Careful, ${friendlyPlayed} is a mistake that gives up momentum. ${
          bestBeforeSan
            ? `${sanToFriendlyPhrase(bestBeforeSan)} is stronger here.`
            : ''
        }`,
        explainMore:
          'This move lets your opponent improve their position or seize key central squares.',
        opponentPlan: oppPlan,
        suggestedMove,
      };
    }

    return {
      classification: 'blunder',
      caption: `Big trouble! ${friendlyPlayed} drops significant material or king safety. ${
        bestBeforeSan
          ? `Play ${sanToFriendlyPhrase(bestBeforeSan)} instead.`
          : ''
      }`,
      explainMore:
        'Check for undefended pieces or tactical threats before moving.',
      opponentPlan: oppPlan,
      suggestedMove,
    };
  }

  public getPositionIdeaAnswer(params: {
    fen: string;
    moves: MoveRecord[];
    evaluation: EngineEvaluation | null;
    opening: OpeningEntry | null;
    skillLevel: SkillLevel;
  }): CoachSpokenOutput {
    const { fen, moves, evaluation, opening, skillLevel } = params;
    const style = detectGameStyle(moves, fen);
    const chess = new Chess(fen);
    const sideToMove = chess.turn() === 'w' ? 'White' : 'Black';
    const bestSan = evaluation?.lines[0]?.pvSan[0];
    const suggestedMove = bestSan ? resolveMoveSquares(fen, bestSan) : undefined;

    const lineHint = bestSan
      ? `The strongest continuation right now is ${sanToFriendlyPhrase(bestSan)}.`
      : 'Focus on central control, piece activity, and king safety.';

    const openingContext = opening
      ? `In this ${opening.name} position, `
      : 'Right now, ';

    const caption = `${openingContext}${sideToMove} is playing a ${style.styleName.toLowerCase()} battle. ${lineHint}`;

    return {
      caption,
      explainMore:
        skillLevel === 'beginner'
          ? `${style.description} Always ask yourself: are my pieces active, and is my king safe?`
          : `${style.description} Top line: ${evaluation?.lines[0]?.pvSan.slice(0, 5).join(' ') || 'Develop harmoniously.'}`,
      suggestedMove,
    };
  }

  public evaluateOpponentPrediction(params: {
    predictedSan: string;
    actualBestSan?: string;
    caseReplySan?: string;
    evaluation: EngineEvaluation | null;
    skillLevel: SkillLevel;
  }): { isAccurate: boolean; caption: string } {
    const { predictedSan, actualBestSan, caseReplySan, evaluation } = params;
    const topThree = evaluation?.lines.map((l) => l.pvSan[0]).filter(Boolean) ?? [];
    const target = caseReplySan ?? actualBestSan ?? topThree[0];

    if (
      predictedSan === caseReplySan ||
      predictedSan === actualBestSan ||
      topThree.includes(predictedSan)
    ) {
      return {
        isAccurate: true,
        caption: `Great read! ${sanToFriendlyPhrase(predictedSan)} is one of the strongest replies your opponent can play here.`,
      };
    }

    return {
      isAccurate: false,
      caption: target
        ? `Interesting guess! Your opponent is more likely to play ${sanToFriendlyPhrase(target)} here to stay active.`
        : `Good thought, though your opponent has sharper central options available.`,
    };
  }
}

export const coachService: CoachProvider = new StructuredCoachProvider();
