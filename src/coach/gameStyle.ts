import { Chess } from 'chess.js';
import { MoveRecord } from '../types/chess';

export interface GameStyleInfo {
  styleName: string;
  tag: string;
  description: string;
}

/**
 * Classifies the current style/character of the chess game after each move
 * based on move history, pawn structure, center tension, and king safety.
 */
export function detectGameStyle(
  moves: MoveRecord[],
  fen: string
): GameStyleInfo {
  if (moves.length === 0) {
    return {
      styleName: 'Starting Position',
      tag: 'Opening Phase',
      description:
        'Fight for the center with e4/d4/c4, develop knights and bishops toward active squares, and castle early.',
    };
  }

  const sans = moves.map((m) => m.san);
  const first = sans[0];
  const second = sans[1];
  const third = sans[2];
  const line = sans.slice(0, 6).join(' ');

  const game = new Chess(fen);
  const castledWhite = sans.some((s, i) => i % 2 === 0 && (s === 'O-O' || s === 'O-O-O'));
  const castledBlack = sans.some((s, i) => i % 2 === 1 && (s === 'O-O' || s === 'O-O-O'));
  const oppositeCastling =
    (sans.some((s, i) => i % 2 === 0 && s === 'O-O') &&
      sans.some((s, i) => i % 2 === 1 && s === 'O-O-O')) ||
    (sans.some((s, i) => i % 2 === 0 && s === 'O-O-O') &&
      sans.some((s, i) => i % 2 === 1 && s === 'O-O'));

  if (oppositeCastling) {
    return {
      styleName: 'Opposite-Side Castling',
      tag: 'Sharp Pawn Storm',
      description:
        'Kings are on opposite flanks — both sides race to launch pawns and open files against the enemy king.',
    };
  }

  // Gambit / aggressive signatures
  if (
    line.startsWith('e4 e5 f4') ||
    line.startsWith('e4 e5 Nf3 Nc6 Bc4 Bc5 b4') ||
    line.startsWith('d4 d5 c4 e5') ||
    line.startsWith('e4 d5 exd5') ||
    line.startsWith('e4 e5 Nf3 Nf6 Nxe5')
  ) {
    return {
      styleName: 'Tactical Gambit',
      tag: 'Aggressive Initiative',
      description:
        'Open lines and rapid development take priority over static pawn structure. Play energetically!',
    };
  }

  // 1.e4 families
  if (first === 'e4') {
    if (!second) {
      return {
        styleName: 'King’s Pawn Opening',
        tag: 'Open & Tactical',
        description:
          'White stakes a claim in the center and opens diagonals for the queen and light-squared bishop.',
      };
    }

    if (second === 'e5') {
      if (third === 'Nc3') {
        return {
          styleName: 'Vienna / Open Game',
          tag: 'Flexible Attack',
          description:
            'Classical center fight with f4 break possibilities and fast piece play.',
        };
      }
      return {
        styleName: 'Open Game (1.e4 e5)',
        tag: 'Classical & Direct',
        description:
          'Symmetrical central tension. Expect rapid development, early castling, and battles over d4 and f7.',
      };
    }

    if (second === 'c5') {
      return {
        styleName: 'Semi-Open · Sicilian',
        tag: 'Sharp & Asymmetrical',
        description:
          'Black unbalances the position immediately on the c-file, inviting rich tactical counterplay.',
      };
    }

    if (second === 'e6' || second === 'c6') {
      return {
        styleName: second === 'e6' ? 'Semi-Open · French' : 'Semi-Open · Caro-Kann',
        tag: 'Solid & Strategic',
        description:
          'Black builds a resilient pawn wall and prepares a timely ...d5/...c5 counterstrike against White’s center.',
      };
    }

    if (second === 'd6' || second === 'g6' || second === 'Nf6') {
      return {
        styleName: 'Hypermodern Defense',
        tag: 'Counter-Attacking',
        description:
          'Black lets White build a broad pawn center first, planning to undermine it later with pieces and pawn breaks.',
      };
    }
  }

  // 1.d4 families
  if (first === 'd4') {
    if (second === 'd5') {
      if (third === 'c4') {
        return {
          styleName: 'Closed Game · Queen’s Gambit',
          tag: 'Positional Squeeze',
          description:
            'Strategic battle for central space, c-file control, and queenside piece harmony.',
        };
      }
      if (sans.includes('Bf4')) {
        return {
          styleName: 'London System',
          tag: 'Structured & Solid',
          description:
            'White constructs a harmonious pyramid of pawns and places pieces on dependable squares before attacking.',
        };
      }
      return {
        styleName: 'Closed Queen’s Pawn',
        tag: 'Positional & Solid',
        description:
          'Measured central buildup with fewer immediate tactical fireworks and focus on piece placement.',
      };
    }

    if (second === 'Nf6') {
      if (sans.includes('g6')) {
        return {
          styleName: 'Indian / Fianchetto System',
          tag: 'Dynamic & Hypermodern',
          description:
            'Black eyes the dark squares with a fianchettoed bishop and prepares dynamic ...e5 or ...c5 breaks.',
        };
      }
      return {
        styleName: 'Indian Defense',
        tag: 'Flexible & Strategic',
        description:
          'Black prevents an immediate 2.e4 and keeps pawn structure flexible to adapt to White’s setup.',
      };
    }

    if (second === 'f5') {
      return {
        styleName: 'Dutch Defense',
        tag: 'Asymmetrical Attack',
        description:
          'Black fights for e4 right away and eyes a kingside attack, accepting slight kingside loosening.',
      };
    }
  }

  // Flank openings
  if (first === 'c4' || first === 'Nf3' || first === 'g3' || first === 'b3') {
    return {
      styleName: 'Flank / Hypermodern Opening',
      tag: 'Flexible Transposition',
      description:
        'Control the center from the wings first while keeping options open to transpose into d4 or English structures.',
    };
  }

  // Fallback midgame refinement
  const moveCount = Math.ceil(moves.length / 2);
  if (moveCount >= 10 && castledWhite && castledBlack) {
    return {
      styleName: 'Early Middlegame',
      tag: 'Maneuvering & Plans',
      description:
        'Both kings are safe — improve your worst-placed piece and look for favorable pawn breaks.',
    };
  }

  if (game.inCheck()) {
    return {
      styleName: 'Tactical Skirmish',
      tag: 'Forcing Sequence',
      description:
        'Direct king pressure is on the board — calculate forcing checks, captures, and threats carefully.',
    };
  }

  return {
    styleName: 'Dynamic Opening Battle',
    tag: 'Balanced Development',
    description:
      'Focus on central presence, harmonious piece development, and timely king safety.',
  };
}
