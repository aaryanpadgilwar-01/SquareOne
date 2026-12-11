import { OpeningEntry } from '../types/chess';

export const STARTER_OPENINGS: OpeningEntry[] = [
  // 1.e4 Openings
  {
    id: 'italian-game',
    eco: 'C50',
    name: 'Italian Game',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
    summary:
      'Classical 1.e4 opening focusing on rapid development, central control, and pressure on f7.',
    isCurated: true,
  },
  {
    id: 'giuoco-piano',
    eco: 'C53',
    name: 'Giuoco Piano',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'],
    summary:
      'Quiet Game: White prepares d4 or builds smoothly with d3 and Nbd2 toward a kingside attack.',
    isCurated: true,
  },
  {
    id: 'fried-liver',
    eco: 'C57',
    name: 'Two Knights · Knight Attack',
    category: '1.e4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'],
    summary:
      'Sharp tactical attack targeting the vulnerable f7 square right out of the opening.',
    isCurated: true,
  },
  {
    id: 'ruy-lopez',
    eco: 'C60',
    name: 'Ruy Lopez (Spanish Game)',
    category: '1.e4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
    summary:
      'One of chess’s deepest classical openings, putting lasting pressure on Black’s defender of e5.',
    isCurated: true,
  },
  {
    id: 'scotch-game',
    eco: 'C45',
    name: 'Scotch Game',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4'],
    summary:
      'Direct central strike on move 3 that opens the center immediately for active piece play.',
    isCurated: true,
  },
  {
    id: 'vienna-game',
    eco: 'C25',
    name: 'Vienna Game',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nc3', 'Nf6', 'Bc4'],
    summary:
      'Flexible 1.e4 system keeping f4 open while developing the queenside knight cleanly.',
    isCurated: true,
  },
  {
    id: 'four-knights',
    eco: 'C47',
    name: 'Four Knights Game',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'],
    summary:
      'Solid, symmetrical opening teaching golden opening principles: knights before bishops, control the center.',
    isCurated: true,
  },

  // 1.d4 Openings
  {
    id: 'queens-gambit',
    eco: 'D06',
    name: "Queen's Gambit",
    category: '1.d4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['d4', 'd5', 'c4'],
    summary:
      'White offers the c-pawn to deflect Black’s central d5 pawn and gain spatial control.',
    isCurated: true,
  },
  {
    id: 'queens-gambit-declined',
    eco: 'D30',
    name: "Queen's Gambit Declined",
    category: '1.d4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6'],
    summary:
      'Classical rock-solid response maintaining Black’s central stake on d5 with ...e6.',
    isCurated: true,
  },
  {
    id: 'queens-gambit-accepted',
    eco: 'D20',
    name: "Queen's Gambit Accepted",
    category: '1.d4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6'],
    summary:
      'Black temporarily takes the c4 pawn to achieve rapid piece development and free counterplay.',
    isCurated: true,
  },
  {
    id: 'london-system',
    eco: 'D02',
    name: 'London System',
    category: '1.d4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4'],
    summary:
      'Solid, easy-to-learn setup where White builds a pyramid pawn structure and places the bishop on f4.',
    isCurated: true,
  },
  {
    id: 'catalan-opening',
    eco: 'E00',
    name: 'Catalan Opening',
    category: '1.d4 Openings',
    difficulty: 'Advanced',
    recommendedSide: 'w',
    movesSan: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2'],
    summary:
      'Positional powerhouse combining the Queen’s Gambit with a long-diagonal kingside fianchetto.',
    isCurated: true,
  },

  // Defenses
  {
    id: 'sicilian-defense',
    eco: 'B20',
    name: 'Sicilian Defense',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4'],
    summary:
      'Asymmetrical, fighting defense where Black battles for the d4 square and c-file counterplay.',
    isCurated: true,
  },
  {
    id: 'sicilian-najdorf',
    eco: 'B90',
    name: 'Sicilian Najdorf',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    summary:
      'Bobby Fischer and Garry Kasparov’s favorite sharp battleground starting with ...a6.',
    isCurated: true,
  },
  {
    id: 'french-defense',
    eco: 'C00',
    name: 'French Defense',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'e6', 'd4', 'd5'],
    summary:
      'Counter-attacking defense where Black challenges White’s e4 pawn immediately with ...d5.',
    isCurated: true,
  },
  {
    id: 'caro-kann',
    eco: 'B12',
    name: 'Caro-Kann Defense',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['e4', 'c6', 'd4', 'd5'],
    summary:
      'Ultra-reliable defense supporting ...d5 without blocking the light-squared bishop on c8.',
    isCurated: true,
  },
  {
    id: 'scandinavian-defense',
    eco: 'B01',
    name: 'Scandinavian Defense',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5'],
    summary:
      'Direct move-1 challenge to e4 that gives Black clear, simple piece development.',
    isCurated: true,
  },
  {
    id: 'kings-indian-defense',
    eco: 'E60',
    name: "King's Indian Defense",
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],
    summary:
      'Dynamic, aggressive hypermodern defense aiming for a kingside storm with ...e5 and ...f5.',
    isCurated: true,
  },
  {
    id: 'nimzo-indian',
    eco: 'E20',
    name: 'Nimzo-Indian Defense',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
    summary:
      'Grandmaster favorite pinning White’s knight to fight for control of the e4 square.',
    isCurated: true,
  },
  {
    id: 'pirc-defense',
    eco: 'B07',
    name: 'Pirc Defense',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6'],
    summary:
      'Hypermodern setup against 1.e4 aiming to fianchetto on g7 and strike at the center later.',
    isCurated: true,
  },
  {
    id: 'dutch-defense',
    eco: 'A80',
    name: 'Dutch Defense',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6'],
    summary:
      'Fighting response to 1.d4 seizing the e4 square right away and aiming for kingside play.',
    isCurated: true,
  },

  // Flank Openings
  {
    id: 'english-opening',
    eco: 'A10',
    name: 'English Opening',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['c4', 'e5', 'Nc3', 'Nf6'],
    summary:
      'Flexible flank opening controlling d5 from the side and often transposing into d4 structures.',
    isCurated: true,
  },
  {
    id: 'reti-opening',
    eco: 'A04',
    name: 'Réti Opening',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['Nf3', 'd5', 'c4', 'e6', 'g3'],
    summary:
      'Hypermodern flank system attacking d5 from afar with Nf3, c4, and a kingside fianchetto.',
    isCurated: true,
  },

  // Gambits
  {
    id: 'kings-gambit',
    eco: 'C30',
    name: "King's Gambit",
    category: 'Gambits',
    difficulty: 'Advanced',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'f4', 'exf4', 'Nf3'],
    summary:
      'Aggressive romantic gambit sacrificing the f-pawn for rapid development and an open f-file.',
    isCurated: true,
  },
  {
    id: 'evans-gambit',
    eco: 'C51',
    name: 'Evans Gambit',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4'],
    summary:
      'Sacrifices the b-pawn for tempo on the bishop and a crushing central buildup with c3 and d4.',
    isCurated: true,
  },
  {
    id: 'stafford-gambit',
    eco: 'C42',
    name: 'Stafford Gambit',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6'],
    summary:
      'Tricky, hyper-sharp gambit for Black seeking fast piece activity and tactical traps.',
    isCurated: true,
  },
];
