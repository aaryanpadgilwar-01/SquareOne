import {
  CaseStepNote,
  OpeningCase,
  OpeningEntry,
  SkillCopy,
} from '../types/chess';

function copy(
  beginner: string,
  intermediate?: string,
  advanced?: string
): SkillCopy {
  return {
    beginner,
    intermediate: intermediate ?? beginner,
    advanced: advanced ?? intermediate ?? beginner,
  };
}

function stepNote(
  spoken: string | SkillCopy,
  explainMore: string | SkillCopy,
  opponentPlan?: string | SkillCopy
): CaseStepNote {
  return {
    spoken: typeof spoken === 'string' ? copy(spoken) : spoken,
    explainMore:
      typeof explainMore === 'string' ? copy(explainMore) : explainMore,
    opponentPlan: opponentPlan
      ? typeof opponentPlan === 'string'
        ? copy(opponentPlan)
        : opponentPlan
      : undefined,
  };
}

interface RawCaseDef {
  id: string;
  caseNumber: number;
  title: string;
  popularityLabel: string;
  popularityPct?: number;
  isRare?: boolean;
  introSpoken: string;
  opponentIdea: string;
  movesSan: string[];
  stepNotes: Record<number, CaseStepNote>;
}

function makeCase(def: RawCaseDef): OpeningCase {
  return {
    id: def.id,
    caseNumber: def.caseNumber,
    title: def.title,
    popularityLabel: def.popularityLabel,
    popularityPct: def.popularityPct,
    isRare: def.isRare,
    introSpoken: copy(def.introSpoken),
    opponentIdea: copy(def.opponentIdea),
    movesSan: def.movesSan,
    stepNotes: def.stepNotes,
  };
}

export const CURATED_OPENINGS: OpeningEntry[] = [
  {
    id: 'italian-game',
    eco: 'C50',
    name: 'Italian Game',
    plainSubtitle: 'A classic, friendly start for beginners',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
    summary:
      'Control the middle, bring out your knights and bishops fast, and point at the weak f7 square.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'italian-bc5',
        caseNumber: 1,
        title: 'Main line: Black mirrors your bishop (3...Bc5)',
        popularityLabel: 'Most common',
        popularityPct: 48,
        introSpoken:
          'Case 1: Black copies your setup with bishop to c5. Let us build a strong center and get our king safe.',
        opponentIdea:
          'Black develops fast and aims at your weak f2 square just like you aim at f7.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4'],
        stepNotes: {
          0: stepNote(
            'Start by pushing your king pawn to e4. This grabs space in the middle and opens paths for your queen and bishop.',
            'Moving e4 claims the center right away and controls d5 and f5, giving your pieces room to breathe.',
            'Black will likely answer with e5 to fight for their share of the center.'
          ),
          2: stepNote(
            'Now play knight to f3. Think about it this way: you develop a piece toward the center and attack Black’s pawn on e5.',
            'Developing knights before bishops is a golden rule. Nf3 attacks e5 immediately and prepares short castling.',
            'Black will usually protect the e5 pawn with knight to c6.'
          ),
          4: stepNote(
            'Play bishop to c4. This puts your bishop on an active diagonal pointing straight at Black’s weakest square, f7.',
            'Only the Black king guards f7 at the start of the game. Placing the bishop on c4 creates long-term tactical pressure.',
            'Black often responds with bishop to c5, copying your active diagonal.'
          ),
          6: stepNote(
            'Push c3 to get ready for d4. You are preparing to build a two-pawn center.',
            'Playing c3 supports a future d4 push so that if Black captures on d4, you can recapture with a pawn and keep two strong center pawns.',
            'Black will bring out their kingside knight to f6, attacking your e4 pawn.'
          ),
          8: stepNote(
            'Strike in the center with d4. You challenge Black’s bishop and open lines for your pieces.',
            'Now that c3 supports d4, pushing d4 grabs space and forces Black to make a decision in the middle.',
            'Black will typically take on d4 and then check on b4 to keep up in development.'
          ),
        },
      }),
      makeCase({
        id: 'italian-nf6',
        caseNumber: 2,
        title: 'Two Knights Defense (3...Nf6)',
        popularityLabel: 'Popular',
        popularityPct: 34,
        introSpoken:
          'Case 2: Black attacks your e4 pawn right away with knight to f6. Here is how we respond cleanly.',
        opponentIdea:
          'Black chooses active counterattack over symmetry, hitting e4 before playing Bc5.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Bc5', 'O-O'],
        stepNotes: {
          0: stepNote(
            'Push your pawn to e4 to claim the center.',
            'Standard classical opening move controlling central squares.',
            'Black answers e5.'
          ),
          2: stepNote(
            'Develop knight to f3 and attack the e5 pawn.',
            'Active development with tempo against e5.',
            'Black defends with knight to c6.'
          ),
          4: stepNote(
            'Bring your bishop out to c4, eyeing f7.',
            'This keeps the option of calm positional play or sharp attacks.',
            'Instead of Bc5, Black strikes back with knight to f6.'
          ),
          6: stepNote(
            'Play pawn to d3 to calmly guard your e4 pawn. This keeps your position rock solid.',
            'While knight to g5 is a famous sharp line, d3 is clean, dependable, and avoids risky traps while letting your bishop on c1 join the game.',
            'Black will usually bring their bishop to c5 and prepare to castle.'
          ),
          8: stepNote(
            'Castle kingside to tuck your king away safely and bring your rook toward the center.',
            'Castling early connects your plans and gets your king out of central skirmishes.',
            'Black will also castle kingside soon.'
          ),
        },
      }),
      makeCase({
        id: 'italian-be7',
        caseNumber: 3,
        title: 'Hungarian Defense (3...Be7)',
        popularityLabel: 'Common',
        popularityPct: 10,
        introSpoken:
          'Case 3: Black plays a quiet defense with bishop to e7. Let us take extra space in the middle.',
        opponentIdea:
          'Black avoids tactical fireworks and prioritizes solid king safety.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Be7', 'd4', 'd6', 'O-O'],
        stepNotes: {
          0: stepNote('Open with pawn to e4.', 'Claims central space.', 'Black answers e5.'),
          2: stepNote('Develop knight to f3.', 'Attacks e5 and prepares castling.', 'Black defends with Nc6.'),
          4: stepNote('Place your bishop on c4.', 'Active diagonal aiming at f7.', 'Black chooses the modest Be7.'),
          6: stepNote(
            'Since Black did not put pressure on d4, push d4 right away to grab space.',
            'Against passive setups like Be7, immediate central expansion with d4 gives White a smooth space advantage.',
            'Black usually shores up e5 with d6.'
          ),
          8: stepNote(
            'Castle kingside to complete your opening safely.',
            'With a strong center and safe king, White enjoys easy piece play.',
            'Black will develop the remaining knight to f6.'
          ),
        },
      }),
      makeCase({
        id: 'italian-d6',
        caseNumber: 4,
        title: 'Semi-Italian Setup (3...d6)',
        popularityLabel: 'Common',
        popularityPct: 5,
        introSpoken:
          'Case 4: Black plays pawn to d6 to lock in the e5 pawn. Let us strike with d4.',
        opponentIdea:
          'Black reinforces the center conservatively before bringing out the dark-squared bishop.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'd6', 'd4', 'Bg4', 'c3'],
        stepNotes: {
          0: stepNote('Start with pawn to e4.', 'Controls center.', 'Black replies e5.'),
          2: stepNote('Play knight to f3.', 'Develops and attacks e5.', 'Black plays Nc6.'),
          4: stepNote('Play bishop to c4.', 'Targets f7.', 'Black reinforces e5 with d6.'),
          6: stepNote(
            'Open the center with d4 before Black catches up in development.',
            'Because Black’s bishop on f8 is still home, White gets strong central pressure with d4.',
            'Black often pins your knight with bishop to g4.'
          ),
          8: stepNote(
            'Support your center firmly with c3 and reinforce d4.',
            'Pawn to c3 defends d4 and stops Black’s knight from jumping into d4.',
            'Black will try to trade or challenge the d4 pawn.'
          ),
        },
      }),
      makeCase({
        id: 'italian-rousseau',
        caseNumber: 5,
        title: 'Rousseau Gambit (3...f5)',
        popularityLabel: 'Rare',
        popularityPct: 3,
        isRare: true,
        introSpoken:
          'Case 5, a rare surprise: Black throws forward f5 to gamble for an attack. Stay calm and strike the center.',
        opponentIdea:
          'Black tries to confuse you and open the f-file at the cost of king safety.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5', 'd4', 'fxe4', 'Nxe5'],
        stepNotes: {
          0: stepNote('Play e4.', 'Classical central start.', 'Black plays e5.'),
          2: stepNote('Develop knight to f3.', 'Attacks e5.', 'Black plays Nc6.'),
          4: stepNote('Play bishop to c4.', 'Aims at f7.', 'Black springs the rare f5 gambit.'),
          6: stepNote(
            'Do not take on f5! Counterattack the center immediately with d4.',
            'Taking on f5 lets Black push e4 with tempo. Pushing d4 opens the position against Black’s exposed king.',
            'Black will likely take on e4.'
          ),
          8: stepNote(
            'Capture the e5 pawn with your knight! Now you threaten the weak f7 square and strong central control.',
            'Nxe5 seizes a central outpost while Black’s kingside is wide open.',
            'Black must defend carefully against Nf7 and Qh5 checks.'
          ),
        },
      }),
    ],
  },

  {
    id: 'giuoco-piano',
    eco: 'C53',
    name: 'Giuoco Piano',
    plainSubtitle: 'The Quiet Game: steady buildup before the attack',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'],
    summary:
      'Build a rock-solid pawn chain with c3 and d3, castle safely, and prepare a well-timed central push.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'giuoco-d3',
        caseNumber: 1,
        title: 'Slow Italian with d3 (5.d3)',
        popularityLabel: 'Most common',
        popularityPct: 55,
        introSpoken:
          'Case 1: Black brings out knight to f6. We protect e4 calmly with d3 and save our energy for a middlegame attack.',
        opponentIdea: 'Black develops smoothly and mirrors your plan.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Stakes claim in the center.', 'Black replies e5.'),
          2: stepNote('Play knight to f3.', 'Develops with an attack on e5.', 'Black plays Nc6.'),
          4: stepNote('Play bishop to c4.', 'Targets f7.', 'Black replies Bc5.'),
          6: stepNote('Play c3 to give your bishop an escape square on c2 and support d4 later.', 'c3 is the hallmark move of the slow Italian.', 'Black plays Nf6, attacking e4.'),
          8: stepNote('Guard e4 calmly with d3. This opens the diagonal for your dark-squared bishop too.', 'Slow Italian keeps central tension intact while every minor piece finds an ideal square.', 'Black plays d6 to protect e5.'),
          10: stepNote('Castle kingside so your king is safe before maneuvering.', 'Next ideas include Bb3, Re1, and Nbd2.', 'Black will castle too.'),
        },
      }),
      makeCase({
        id: 'giuoco-a6',
        caseNumber: 2,
        title: 'Black plays ...a6 early (5...a6)',
        popularityLabel: 'Popular',
        popularityPct: 28,
        introSpoken:
          'Case 2: Black makes room for their bishop with a6. Let us continue castling and preparing our queenside knight.',
        opponentIdea: 'Black prevents Bb5 and gives the c5 bishop a safe retreat on a7.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'a6', 'O-O'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center control.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develops and attacks.', 'Black plays Nc6.'),
          4: stepNote('Play Bc4.', 'Targets f7.', 'Black plays Bc5.'),
          6: stepNote('Play c3.', 'Supports d4 and b4 ideas.', 'Black plays Nf6.'),
          8: stepNote('Play d3 to solidify e4.', 'Solid center.', 'Black plays a6.'),
          10: stepNote('Castle safely! You can follow with a4 or Re1.', 'Keep developing harmoniously.', 'Black will retreat Ba7 or castle.'),
        },
      }),
      makeCase({
        id: 'giuoco-gambit',
        caseNumber: 3,
        title: 'Sharp Center Strike (5.d4 exd4 6.e5)',
        popularityLabel: 'Rare',
        popularityPct: 17,
        isRare: true,
        introSpoken:
          'Case 3: Instead of waiting, let us play the sharp Greco attack with d4 right away.',
        opponentIdea: 'Black takes on d4 and tries to hold the center.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'e5'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center.', 'Black replies e5.'),
          2: stepNote('Develop Nf3.', 'Attack e5.', 'Black plays Nc6.'),
          4: stepNote('Develop Bc4.', 'Eye f7.', 'Black plays Bc5.'),
          6: stepNote('Prepare the center strike with c3.', 'Supports d4.', 'Black plays Nf6.'),
          8: stepNote('Push d4 immediately to open lines!', 'Aggressive central break.', 'Black captures exd4.'),
          10: stepNote('Push e5! Kick Black’s knight right out of f6.', 'Now Black usually has to counterattack with d5!', 'Black plays d5 to counter-strike your bishop.'),
        },
      }),
    ],
  },

  {
    id: 'ruy-lopez',
    eco: 'C60',
    name: 'Ruy Lopez (Spanish Game)',
    plainSubtitle: 'Deep, strategic pressure from move three',
    category: '1.e4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
    summary:
      'Put subtle, lasting pressure on Black’s knight defending e5, then build a grand central plan.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'ruy-morphy',
        caseNumber: 1,
        title: 'Morphy Defense (3...a6)',
        popularityLabel: 'Most common',
        popularityPct: 62,
        introSpoken:
          'Case 1: Black asks your bishop a question with a6. Tuck the bishop back to a4 to keep the pressure alive.',
        opponentIdea: 'Black prepares ...b5 later to chase your bishop away if needed.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
        stepNotes: {
          0: stepNote('Push pawn to e4.', 'Claims central space.', 'Black answers e5.'),
          2: stepNote('Develop knight to f3, attacking e5.', 'Rapid kingside development.', 'Black defends with Nc6.'),
          4: stepNote('Play bishop to b5, the signature move of the Spanish Game. You pressure the knight that guards e5.', 'Bb5 creates long-term strategic tension on Black’s center.', 'Black almost always asks the bishop with a6.'),
          6: stepNote('Drop the bishop back to a4. Keep it on the dangerous diagonal rather than trading too soon.', 'Retreating to a4 preserves your bishop pair and pins the knight once d6 is played.', 'Black develops knight to f6, attacking e4.'),
          8: stepNote('Castle kingside! Notice your e4 pawn is indirectly safe because taking it runs into Re1.', 'Castling activates your rook on e1 to defend e4 tactically.', 'Black will play Be7 or b5 next.'),
        },
      }),
      makeCase({
        id: 'ruy-berlin',
        caseNumber: 2,
        title: 'Berlin Defense (3...Nf6)',
        popularityLabel: 'Popular',
        popularityPct: 20,
        introSpoken:
          'Case 2: Black skips a6 and counterattacks e4 immediately with knight to f6. Castle calmly.',
        opponentIdea: 'Black aims for a super-solid endgame or rock-hard defensive wall.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'd4'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center.', 'Black replies e5.'),
          2: stepNote('Play Nf3.', 'Attack e5.', 'Black plays Nc6.'),
          4: stepNote('Play Bb5.', 'Spanish pressure.', 'Black attacks e4 with Nf6.'),
          6: stepNote('Castle kingside right away! Do not worry about the e4 pawn.', 'After Nxe4, White opens the center with d4 and Re1.', 'Black may grab the e4 pawn.'),
          8: stepNote('Strike the center with d4! You open the e-file and regain your pawn with strong activity.', 'd4 leads to open, energetic play for White.', 'Black will retreat Nd6 to hit your bishop.'),
        },
      }),
      makeCase({
        id: 'ruy-classical',
        caseNumber: 3,
        title: 'Classical Defense (3...Bc5)',
        popularityLabel: 'Common',
        popularityPct: 9,
        introSpoken:
          'Case 3: Black puts their bishop on c5. Play c3 so you can push d4 with tempo.',
        opponentIdea: 'Black develops actively and eyes your f2 square.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Bc5', 'c3', 'Nf6', 'd4'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Play Bb5.', 'Pressure Nc6.', 'Black plays Bc5.'),
          6: stepNote('Play c3 to prepare d4 and hit Black’s c5 bishop.', 'c3 gains a crucial tempo once d4 arrives.', 'Black develops Nf6.'),
          8: stepNote('Push d4! Attack the bishop and take over the center.', 'White seizes space and initiative.', 'Black usually takes exd4.'),
        },
      }),
      makeCase({
        id: 'ruy-steinitz',
        caseNumber: 4,
        title: 'Steinitz Defense (3...d6)',
        popularityLabel: 'Common',
        popularityPct: 5,
        introSpoken:
          'Case 4: Black plays d6 to hold e5 tightly. Strike the middle with d4 right away.',
        opponentIdea: 'Black plays solidly at the cost of cramping their dark-squared bishop.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'd6', 'd4', 'Bd7', 'Nc3'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Play Bb5.', 'Pin threat.', 'Black plays d6.'),
          6: stepNote('Push d4 immediately to challenge Black’s cramped setup.', 'Strong central break.', 'Black breaks the pin with Bd7.'),
          8: stepNote('Develop knight to c3 to add pressure on d5.', 'Every White piece stands well.', 'Black will take exd4 or play Nf6.'),
        },
      }),
      makeCase({
        id: 'ruy-schliemann',
        caseNumber: 5,
        title: 'Schliemann Gambit (3...f5)',
        popularityLabel: 'Rare',
        popularityPct: 4,
        isRare: true,
        introSpoken:
          'Case 5, a rare sharp gambit: Black strikes with f5. Develop knight to c3 to keep control.',
        opponentIdea: 'Black sacrifices a pawn for wild kingside play.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'f5', 'Nc3', 'fxe4', 'Nxe4'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Play Bb5.', 'Spanish.', 'Black plays the rare f5 gambit.'),
          6: stepNote('Develop knight to c3 to stay calm and reinforce e4.', 'Nc3 is the cleanest, safest answer against the Schliemann.', 'Black usually captures on e4.'),
          8: stepNote('Recapture with the knight on e4! You stand nicely in the center.', 'White gets a healthy position with easy development.', 'Black will push d5 next.'),
        },
      }),
    ],
  },

  {
    id: 'scotch-game',
    eco: 'C45',
    name: 'Scotch Game',
    plainSubtitle: 'Fast, open action in the center from move three',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4'],
    summary:
      'Break open the middle on move 3 to give your pieces free diagonals and clear plans.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'scotch-classical',
        caseNumber: 1,
        title: 'Classical Scotch (4...Bc5)',
        popularityLabel: 'Most common',
        popularityPct: 45,
        introSpoken:
          'Case 1: Black brings their bishop to c5 to attack your knight. Defend it smoothly with bishop to e3.',
        opponentIdea: 'Black puts pressure on your centralized d4 knight.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5', 'Be3'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Attack e5.', 'Black plays Nc6.'),
          4: stepNote('Strike right away with d4! Challenge Black’s center immediately.', 'The Scotch opens lines fast.', 'Black captures exd4.'),
          6: stepNote('Recapture on d4 with your knight.', 'A central knight controls lots of squares.', 'Black plays Bc5, attacking your knight.'),
          8: stepNote('Defend your knight by developing bishop to e3! You develop and protect at the same time.', 'If Black trades on d4, you recapture with the bishop in the center.', 'Black will play Qf6 next.'),
        },
      }),
      makeCase({
        id: 'scotch-schmidt',
        caseNumber: 2,
        title: 'Schmidt Variation (4...Nf6)',
        popularityLabel: 'Popular',
        popularityPct: 38,
        introSpoken:
          'Case 2: Black attacks e4 with knight to f6. Trade knights on c6 and push e5.',
        opponentIdea: 'Black races to attack e4 before you consolidate.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6', 'e5'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Attack e5.', 'Black plays Nc6.'),
          4: stepNote('Push d4.', 'Open the center.', 'Black takes exd4.'),
          6: stepNote('Recapture with the knight.', 'Strong knight.', 'Black attacks e4 with Nf6.'),
          8: stepNote('Trade knights on c6! This damages Black’s queenside pawns.', 'Doubling Black’s c-pawns creates a lasting structural target.', 'Black recaptures bxc6.'),
          10: stepNote('Push e5 to kick Black’s knight and claim space.', 'Black’s knight has to jump into e4 or retreat.', 'Black usually plays Qe7 to pin the pawn.'),
        },
      }),
      makeCase({
        id: 'scotch-qh4',
        caseNumber: 3,
        title: 'Steinitz Queen Attack (4...Qh4)',
        popularityLabel: 'Rare',
        popularityPct: 17,
        isRare: true,
        introSpoken:
          'Case 3, a tricky queen sortie: Black plays queen to h4. Guard e4 with knight to c3.',
        opponentIdea: 'Black tries to grab e4 with check and disrupt your coordination.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Qh4', 'Nc3'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Push d4.', 'Scotch.', 'Black takes exd4.'),
          6: stepNote('Take back with Nxd4.', 'Centralize.', 'Black brings the queen out early to h4.'),
          8: stepNote('Stay cool and defend e4 with knight to c3.', 'If Black takes e4, you gain massive lead in development.', 'Black will play Bb4 to pin the knight.'),
        },
      }),
    ],
  },

  {
    id: 'vienna-game',
    eco: 'C25',
    name: 'Vienna Game',
    plainSubtitle: 'Flexible attacking setup with knight to c3',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nc3', 'Nf6', 'Bc4'],
    summary:
      'Develop your queenside knight early, guard e4, and prepare an energetic f4 attack.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'vienna-nf6',
        caseNumber: 1,
        title: 'Falkbeer Variation (2...Nf6)',
        popularityLabel: 'Most common',
        popularityPct: 54,
        introSpoken:
          'Case 1: Black develops knight to f6. Bring your bishop to c4 and set up the Vienna Gambit ideas.',
        opponentIdea: 'Black attacks e4 immediately to stop smooth development.',
        movesSan: ['e4', 'e5', 'Nc3', 'Nf6', 'Bc4', 'Nc6', 'd3'],
        stepNotes: {
          0: stepNote('Open with pawn to e4.', 'Claims space.', 'Black replies e5.'),
          2: stepNote('Play knight to c3. You guard e4 and keep the f4 push open.', 'This avoids early Petroff symmetry.', 'Black plays Nf6.'),
          4: stepNote('Place your bishop on c4, targeting f7.', 'Watch out for Nxe4 traps — if Black takes, you have Qh5!', 'Black plays Nc6.'),
          6: stepNote('Solidify e4 with d3 before launching f4.', 'Steady buildup toward a kingside attack.', 'Black will play Bc5 or Na5.'),
        },
      }),
      makeCase({
        id: 'vienna-nc6',
        caseNumber: 2,
        title: 'Max Lange Defense (2...Nc6)',
        popularityLabel: 'Popular',
        popularityPct: 32,
        introSpoken:
          'Case 2: Black mirrors with knight to c6. Bring out bishop to c4 and prepare f4.',
        opponentIdea: 'Black controls d4 and waits to see your plan.',
        movesSan: ['e4', 'e5', 'Nc3', 'Nc6', 'Bc4', 'Nf6', 'd3'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black replies e5.'),
          2: stepNote('Play Nc3.', 'Guards e4.', 'Black plays Nc6.'),
          4: stepNote('Play Bc4.', 'Targets f7.', 'Black plays Nf6.'),
          6: stepNote('Play d3 to lock in the center and prepare f4 next.', 'Simple and strong.', 'Black plays Bc5.'),
        },
      }),
      makeCase({
        id: 'vienna-bc5',
        caseNumber: 3,
        title: 'Anderssen Defense (2...Bc5)',
        popularityLabel: 'Rare',
        popularityPct: 14,
        isRare: true,
        introSpoken:
          'Case 3: Black develops bishop to c5 early. Play knight to f3 to challenge e5.',
        opponentIdea: 'Black keeps their kingside knight flexible.',
        movesSan: ['e4', 'e5', 'Nc3', 'Bc5', 'Nf3', 'd6', 'Na4'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nc3.', 'Vienna.', 'Black plays Bc5.'),
          4: stepNote('Develop knight to f3.', 'Attacks e5.', 'Black defends with d6.'),
          6: stepNote('Jump knight to a4 to win Black’s strong c5 bishop!', 'Trading a knight for that bishop gives you the bishop pair.', 'Black retreats Bb6.'),
        },
      }),
    ],
  },

  {
    id: 'four-knights',
    eco: 'C47',
    name: 'Four Knights Game',
    plainSubtitle: 'Learn golden opening rules with symmetrical knights',
    category: '1.e4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'],
    summary:
      'Put all four knights into action early, then choose between solid positional play or the Scotch strike.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'four-knights-bb5',
        caseNumber: 1,
        title: 'Spanish Four Knights (4.Bb5)',
        popularityLabel: 'Most common',
        popularityPct: 55,
        introSpoken: 'Case 1: After all four knights come out, pin Black’s knight with bishop to b5.',
        opponentIdea: 'Black mirrors with Bb4 or defends cleanly.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Bb5', 'Bb4', 'O-O'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Attack e5.', 'Black plays Nc6.'),
          4: stepNote('Develop your second knight to c3.', 'Classic development.', 'Black mirrors Nf6.'),
          6: stepNote('Play bishop to b5 to pressure c6.', 'Spanish style.', 'Black mirrors Bb4.'),
          8: stepNote('Castle kingside to keep your king safe.', 'Clean and symmetrical.', 'Black also castles.'),
        },
      }),
      makeCase({
        id: 'four-knights-d4',
        caseNumber: 2,
        title: 'Scotch Four Knights (4.d4)',
        popularityLabel: 'Popular',
        popularityPct: 35,
        introSpoken: 'Case 2: Break the symmetry with d4 to open the center right away.',
        opponentIdea: 'Black captures on d4 and tries to equalize.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'd4', 'exd4', 'Nxd4'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Play Nc3.', 'Develop.', 'Black plays Nf6.'),
          6: stepNote('Strike with d4 to avoid boring symmetry.', 'Opens lines immediately.', 'Black takes exd4.'),
          8: stepNote('Recapture with your knight.', 'Active central knight.', 'Black plays Bb4.'),
        },
      }),
    ],
  },

  {
    id: 'queens-gambit',
    eco: 'D06',
    name: "Queen's Gambit",
    plainSubtitle: 'Challenge the center by offering your c-pawn',
    category: '1.d4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['d4', 'd5', 'c4'],
    summary:
      'Offer the c4 pawn to lure Black’s central d5 pawn away, gaining space and control.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'qg-declined',
        caseNumber: 1,
        title: "Queen's Gambit Declined (2...e6)",
        popularityLabel: 'Most common',
        popularityPct: 42,
        introSpoken:
          'Case 1: Black declines your gambit and supports d5 with e6. Develop your knights and attack d5.',
        opponentIdea: 'Black keeps a firm grip on the d5 square.',
        movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5'],
        stepNotes: {
          0: stepNote('Open with queen pawn to d4.', 'Claims space and protects e5/c5.', 'Black replies d5.'),
          2: stepNote('Play c4, the Queen’s Gambit! You invite Black to give up their central d5 pawn.', 'It is not a real sacrifice — if Black takes, you can win it back easily.', 'Black defends d5 with e6.'),
          4: stepNote('Develop knight to c3 to pile pressure onto the d5 pawn.', 'Nc3 fights for d5 and e4.', 'Black develops Nf6.'),
          6: stepNote('Pin the knight with bishop to g5! Now Black’s defender of d5 is under pressure.', 'Bg5 is the classic plan in the Queen’s Gambit.', 'Black usually plays Be7 to break the pin.'),
        },
      }),
      makeCase({
        id: 'qg-slav',
        caseNumber: 2,
        title: 'Slav Defense (2...c6)',
        popularityLabel: 'Popular',
        popularityPct: 30,
        introSpoken:
          'Case 2: Black defends d5 with c6 so their light-squared bishop stays free. Develop knight to f3.',
        opponentIdea: 'Black supports d5 without blocking the c8 bishop.',
        movesSan: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black replies d5.'),
          2: stepNote('Offer c4.', 'Queen’s Gambit.', 'Black plays c6.'),
          4: stepNote('Play knight to f3 first. This stops Black from playing e5 easily.', 'Solid control of e5.', 'Black plays Nf6.'),
          6: stepNote('Bring your other knight to c3 to pressure d5.', 'Harmonious piece setup.', 'Black may take dxc4 or play e6.'),
        },
      }),
      makeCase({
        id: 'qg-accepted',
        caseNumber: 3,
        title: "Queen's Gambit Accepted (2...dxc4)",
        popularityLabel: 'Common',
        popularityPct: 18,
        introSpoken:
          'Case 3: Black takes your c4 pawn! Do not panic — push e3 or e4 to win it back with your bishop.',
        opponentIdea: 'Black gives up the center temporarily for fast piece development.',
        movesSan: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black plays d5.'),
          2: stepNote('Play c4.', 'Queen’s Gambit.', 'Black accepts with dxc4.'),
          4: stepNote('Play knight to f3 to stop Black from playing e5.', 'Prevents Black from keeping the extra pawn cleanly.', 'Black develops Nf6.'),
          6: stepNote('Play e3! Your bishop on f1 is ready to recapture c4 immediately.', 'White regains the pawn with a bigger center.', 'Black plays e6.'),
        },
      }),
      makeCase({
        id: 'qg-albin',
        caseNumber: 4,
        title: 'Albin Countergambit (2...e5)',
        popularityLabel: 'Rare',
        popularityPct: 10,
        isRare: true,
        introSpoken:
          'Case 4, a rare counter-gambit: Black thrusts e5! Take on e5 and develop calmly.',
        opponentIdea: 'Black sacrifices a pawn to push d4 and cramp you.',
        movesSan: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black plays d5.'),
          2: stepNote('Play c4.', 'Queen’s Gambit.', 'Black tries the tricky e5 countergambit.'),
          4: stepNote('Capture the free e5 pawn.', 'White accepts the extra pawn cleanly.', 'Black pushes d4 to gain space.'),
          6: stepNote('Develop knight to f3 and prepare g3 or Nbd2 to attack that advanced d4 pawn.', 'Steady development defeats the gambit.', 'Black plays Nc6.'),
        },
      }),
    ],
  },

  {
    id: 'queens-gambit-declined',
    eco: 'D30',
    name: "Queen's Gambit Declined",
    plainSubtitle: 'Rock-solid Black defense keeping control of d5',
    category: '1.d4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6'],
    summary:
      'Hold the d5 square firmly with ...e6, unpin with ...Be7, castle early, and break with ...c5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'qgd-bg5',
        caseNumber: 1,
        title: 'Orthodox Main Line (4.Bg5)',
        popularityLabel: 'Most common',
        popularityPct: 60,
        introSpoken:
          'Case 1: White pins your knight with bishop to g5. Break the pin calmly with bishop to e7.',
        opponentIdea: 'White puts pressure on your f6 knight and d5 pawn.',
        movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O'],
        stepNotes: {
          1: stepNote('Meet 1.d4 with d5 to claim equal space in the center.', 'Strong central anchor.', 'White plays c4.'),
          3: stepNote('Defend d5 solidly with e6.', 'Avoids losing central presence.', 'White develops Nc3.'),
          5: stepNote('Develop knight to f6, supporting d5.', 'Natural kingside development.', 'White pins with Bg5.'),
          7: stepNote('Unpin immediately with bishop to e7!', 'Simple, solid, and prepares castling.', 'White plays e3.'),
          9: stepNote('Castle kingside to secure your king before breaking with c5.', 'Next plans are h6, b6, and Bb7 or c5.', 'White will play Nf3.'),
        },
      }),
      makeCase({
        id: 'qgd-exchange',
        caseNumber: 2,
        title: 'Exchange Variation (4.cxd5)',
        popularityLabel: 'Popular',
        popularityPct: 28,
        introSpoken:
          'Case 2: White trades pawns on d5 early. Take back with the e-pawn to free your light-squared bishop.',
        opponentIdea: 'White aims for a minority attack on the queenside later.',
        movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'cxd5', 'exd5', 'Bg5', 'c6'],
        stepNotes: {
          1: stepNote('Play d5.', 'Center.', 'White plays c4.'),
          3: stepNote('Play e6.', 'Hold d5.', 'White plays Nc3.'),
          5: stepNote('Play Nf6.', 'Develop.', 'White takes cxd5.'),
          7: stepNote('Recapture with your e-pawn! Suddenly your c8 bishop has a wide open path.', 'exd5 frees your problem bishop on c8.', 'White pins with Bg5.'),
          9: stepNote('Reinforce d5 with c6. Your center is rock solid.', 'Next play Be7, O-O, and Bf5 or Bg4.', 'White plays e3.'),
        },
      }),
      makeCase({
        id: 'qgd-catalan-style',
        caseNumber: 3,
        title: 'Quiet Nf3 Setup (4.Nf3)',
        popularityLabel: 'Common',
        popularityPct: 12,
        introSpoken: 'Case 3: White plays knight to f3. Continue smoothly with bishop to e7.',
        opponentIdea: 'White keeps bishop options flexible.',
        movesSan: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Be7', 'Bf4', 'O-O'],
        stepNotes: {
          1: stepNote('Play d5.', 'Center.', 'White plays c4.'),
          3: stepNote('Play e6.', 'Solid.', 'White plays Nc3.'),
          5: stepNote('Play Nf6.', 'Develop.', 'White plays Nf3.'),
          7: stepNote('Play bishop to e7 to get ready to castle.', 'Reliable order.', 'White plays Bf4.'),
          9: stepNote('Castle early and prepare c5 to challenge White’s center.', 'Balanced position.', 'White plays e3.'),
        },
      }),
    ],
  },

  {
    id: 'queens-gambit-accepted',
    eco: 'D20',
    name: "Queen's Gambit Accepted",
    plainSubtitle: 'Grab the c4 pawn for fast, free piece play',
    category: '1.d4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6'],
    summary:
      'Take the pawn temporarily, avoid hanging onto it greedily, and strike back with ...c5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'qga-e3',
        caseNumber: 1,
        title: 'Main Line (3.Nf3 Nf6 4.e3)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken:
          'Case 1: White prepares to win back c4 with e3. Strike the center with e6 and c5.',
        opponentIdea: 'White wants to recapture c4 cleanly with the bishop.',
        movesSan: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6', 'Bxc4', 'c5'],
        stepNotes: {
          1: stepNote('Meet d4 with d5.', 'Center.', 'White plays c4.'),
          3: stepNote('Accept the gambit with dxc4!', 'You do not try to hold c4 forever — you use the time to develop.', 'White plays Nf3.'),
          5: stepNote('Develop knight to f6 to stop e4.', 'Controls e4.', 'White plays e3.'),
          7: stepNote('Play e6 to open your dark-squared bishop and prepare c5.', 'Simple development.', 'White recaptures Bxc4.'),
          9: stepNote('Hit White’s center right back with c5!', 'Open c-file and active pieces.', 'White castles O-O.'),
        },
      }),
      makeCase({
        id: 'qga-e4',
        caseNumber: 2,
        title: 'Aggressive Center (3.e4)',
        popularityLabel: 'Popular',
        popularityPct: 35,
        introSpoken:
          'Case 2: White grabs a huge center with e4. Challenge it immediately with e5 or Nf6!',
        opponentIdea: 'White builds a big pawn duo on d4 and e4.',
        movesSan: ['d4', 'd5', 'c4', 'dxc4', 'e4', 'e5', 'Nf3', 'exd4'],
        stepNotes: {
          1: stepNote('Play d5.', 'Center.', 'White plays c4.'),
          3: stepNote('Take dxc4.', 'QGA.', 'White pushes e4 aggressively.'),
          5: stepNote('Strike back immediately with e5! Do not let White keep both center pawns.', 'e5 forces open play.', 'White defends with Nf3.'),
          7: stepNote('Capture on d4! You get active piece play.', 'Tactical clarity.', 'White plays Bxc4.'),
        },
      }),
    ],
  },

  {
    id: 'london-system',
    eco: 'D02',
    name: 'London System',
    plainSubtitle: 'Easy-to-remember triangle setup for White',
    category: '1.d4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4'],
    summary:
      'Put your bishop on f4, build a sturdy pawn pyramid on c3-d4-e3, and play comfortably against almost anything.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'london-main',
        caseNumber: 1,
        title: 'Classical Setup (2...Nf6 3...e6)',
        popularityLabel: 'Most common',
        popularityPct: 50,
        introSpoken:
          'Case 1: Black develops calmly. Bring your dark-squared bishop to f4 and complete the London pawn pyramid.',
        opponentIdea: 'Black builds a solid center and looks to break with ...c5.',
        movesSan: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'e6', 'e3', 'Bd6', 'Bg3'],
        stepNotes: {
          0: stepNote('Start with pawn to d4.', 'Claims the center.', 'Black replies d5.'),
          2: stepNote('Develop knight to f3.', 'Controls e5 and keeps things flexible.', 'Black plays Nf6.'),
          4: stepNote('Bring your bishop out to f4 BEFORE playing e3, so it never gets trapped behind your pawns.', 'That is the number-one secret of the London System.', 'Black plays e6.'),
          6: stepNote('Play e3 to complete half of your sturdy pawn triangle.', 'Supports d4 and lets your f1 bishop out.', 'Black challenges your bishop with Bd6.'),
          8: stepNote('Drop your bishop back to g3! If Black trades, you open the h-file for your rook.', 'Retreating to g3 keeps tension and activates your h1 rook if Black takes.', 'Black will castle.'),
        },
      }),
      makeCase({
        id: 'london-c5',
        caseNumber: 2,
        title: 'Early ...c5 Counterattack (3...c5)',
        popularityLabel: 'Popular',
        popularityPct: 30,
        introSpoken:
          'Case 2: Black tries to break your center early with c5. Support d4 calmly with e3 and c3.',
        opponentIdea: 'Black targets d4 and b2 right away.',
        movesSan: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'c5', 'e3', 'Nc6', 'c3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black replies d5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nf6.'),
          4: stepNote('Play Bf4.', 'London bishop.', 'Black strikes with c5.'),
          6: stepNote('Play e3 to guard d4 calmly.', 'Do not take on c5 — hold your structure.', 'Black develops Nc6.'),
          8: stepNote('Play c3! Now your d4 pawn has two defenders and your queen can move safely.', 'c3 completes the rock-solid pyramid.', 'Black plays Qb6 or e6.'),
        },
      }),
      makeCase({
        id: 'london-bf5',
        caseNumber: 3,
        title: 'Mirrored London (3...Bf5)',
        popularityLabel: 'Common',
        popularityPct: 20,
        introSpoken:
          'Case 3: Black copies your bishop move on f5. Strike the queenside with c4!',
        opponentIdea: 'Black plays symmetrically.',
        movesSan: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'Bf5', 'c4', 'e6', 'Qb3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black plays d5.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays Nf6.'),
          4: stepNote('Play Bf4.', 'London.', 'Black mirrors with Bf5.'),
          6: stepNote('Since Black’s light-squared bishop left the queenside, push c4 to target b7!', 'Dynamic switch to exploit b7.', 'Black defends with e6.'),
          8: stepNote('Play queen to b3! You attack both b7 and d5.', 'Active queenside pressure.', 'Black must defend b7.'),
        },
      }),
    ],
  },

  {
    id: 'catalan-opening',
    eco: 'E00',
    name: 'Catalan Opening',
    plainSubtitle: 'Long-range bishop pressure along the light squares',
    category: '1.d4 Openings',
    difficulty: 'Advanced',
    recommendedSide: 'w',
    movesSan: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2'],
    summary:
      'Combine the Queen’s Gambit with a kingside fianchetto on g2 for relentless queenside pressure.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'catalan-closed',
        caseNumber: 1,
        title: 'Closed Catalan (4...Be7)',
        popularityLabel: 'Most common',
        popularityPct: 58,
        introSpoken: 'Case 1: Black keeps the center closed. Put your bishop on g2 and castle.',
        opponentIdea: 'Black builds a solid wall on d5 and c6.',
        movesSan: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7', 'Nf3', 'O-O', 'O-O'],
        stepNotes: {
          0: stepNote('Open with d4.', 'Center.', 'Black plays Nf6.'),
          2: stepNote('Play c4.', 'Space.', 'Black plays e6.'),
          4: stepNote('Prepare the fianchetto with g3.', 'Catalan signature.', 'Black plays d5.'),
          6: stepNote('Place your bishop on g2, aiming all the way across the board at b7.', 'The Catalan bishop rules the long diagonal.', 'Black plays Be7.'),
          8: stepNote('Develop knight to f3.', 'Smooth development.', 'Black castles.'),
          10: stepNote('Castle kingside! Next you will pressure d5 and c6.', 'Great long-term positional edge.', 'Black develops Nbd7.'),
        },
      }),
      makeCase({
        id: 'catalan-open',
        caseNumber: 2,
        title: 'Open Catalan (4...dxc4)',
        popularityLabel: 'Popular',
        popularityPct: 42,
        introSpoken: 'Case 2: Black takes on c4. Your g2 bishop will shine down the diagonal.',
        opponentIdea: 'Black accepts the pawn to disrupt your rhythm.',
        movesSan: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'dxc4', 'Nf3'],
        stepNotes: {
          0: stepNote('Play d4.', 'Center.', 'Black plays Nf6.'),
          2: stepNote('Play c4.', 'Space.', 'Black plays e6.'),
          4: stepNote('Play g3.', 'Fianchetto prep.', 'Black plays d5.'),
          6: stepNote('Play Bg2.', 'Long diagonal.', 'Black takes dxc4.'),
          8: stepNote('Play knight to f3! You can win c4 back with Qa4 or Ne5.', 'White’s bishop on g2 dominates.', 'Black plays Be7 or a6.'),
        },
      }),
    ],
  },

  {
    id: 'sicilian-defense',
    eco: 'B20',
    name: 'Sicilian Defense',
    plainSubtitle: 'Black’s boldest counterattack against 1.e4',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4'],
    summary:
      'Break symmetry on move 1 by fighting for the d4 square from the flank and creating sharp counterplay.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'sicilian-open',
        caseNumber: 1,
        title: 'Open Sicilian (2.Nf3 & 3.d4)',
        popularityLabel: 'Most common',
        popularityPct: 55,
        introSpoken:
          'Case 1: White plays the Open Sicilian. Trade your c-pawn for White’s center d-pawn and develop your knight.',
        opponentIdea: 'White wants fast piece play and a kingside attack.',
        movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3'],
        stepNotes: {
          1: stepNote('Answer 1.e4 with pawn to c5! This stops White from comfortably building an e4-d4 center.', 'You trade a side pawn for a center pawn later, giving you an extra central pawn.', 'White usually plays knight to f3.'),
          3: stepNote('Play pawn to d6 to guard e5 and open your c8 bishop.', 'Flexible move keeping many Sicilian setups open.', 'White pushes d4.'),
          5: stepNote('Capture on d4! Always swap your flank c-pawn for White’s central d-pawn.', 'This opens your c-file for your rook later.', 'White recaptures Nxd4.'),
          7: stepNote('Develop knight to f6 and attack White’s e4 pawn immediately!', 'Forces White to defend e4 with Nc3.', 'White plays Nc3.'),
        },
      }),
      makeCase({
        id: 'sicilian-alapin',
        caseNumber: 2,
        title: 'Alapin Variation (2.c3)',
        popularityLabel: 'Popular',
        popularityPct: 20,
        introSpoken:
          'Case 2: White plays c3 to prepare d4 with a pawn. Strike the center immediately with knight to f6 or d5.',
        opponentIdea: 'White avoids main-line theory and aims for a strong pawn center.',
        movesSan: ['e4', 'c5', 'c3', 'Nf6', 'e5', 'Nd5', 'd4', 'cxd4'],
        stepNotes: {
          1: stepNote('Play c5.', 'Sicilian.', 'White plays c3.'),
          3: stepNote('Attack e4 immediately with knight to f6! Do not give White time to build easily.', 'Nf6 forces e5 or d3.', 'White pushes e5.'),
          5: stepNote('Jump your knight into d5! From here it eyes the queenside and pressures e5.', 'The knight is well-placed on d5.', 'White plays d4.'),
          7: stepNote('Trade pawns with cxd4 to challenge White’s center.', 'Follow with d6 to chip away at e5.', 'White takes cxd4.'),
        },
      }),
      makeCase({
        id: 'sicilian-closed',
        caseNumber: 3,
        title: 'Closed Sicilian (2.Nc3)',
        popularityLabel: 'Common',
        popularityPct: 15,
        introSpoken:
          'Case 3: White keeps the center closed with knight to c3. Build smoothly with Nc6 and g6.',
        opponentIdea: 'White wants a slow kingside pawn storm with g3 and f4.',
        movesSan: ['e4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7'],
        stepNotes: {
          1: stepNote('Play c5.', 'Sicilian.', 'White plays Nc3.'),
          3: stepNote('Develop knight to c6 to control d4.', 'Matches White’s setup.', 'White plays g3.'),
          5: stepNote('Play g6 so your bishop can control the long dark diagonal.', 'Great against the Closed Sicilian.', 'White plays Bg2.'),
          7: stepNote('Put your bishop on g7! Next you will play d6, e6, and Nge7.', 'Solid queenside counterplay awaits.', 'White plays d3.'),
        },
      }),
      makeCase({
        id: 'sicilian-smith-morra',
        caseNumber: 4,
        title: 'Smith-Morra Gambit (2.d4 cxd4 3.c3)',
        popularityLabel: 'Rare',
        popularityPct: 10,
        isRare: true,
        introSpoken:
          'Case 4, a sharp gambit: White offers a pawn on c3. Take it and develop your knights solidly.',
        opponentIdea: 'White sacrifices a pawn for blazing fast development.',
        movesSan: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6'],
        stepNotes: {
          1: stepNote('Play c5.', 'Sicilian.', 'White pushes d4.'),
          3: stepNote('Take cxd4.', 'Open lines.', 'White offers c3.'),
          5: stepNote('Accept the pawn with dxc3! You are up a pawn, now develop carefully.', 'Play e6, Nc6, d6, and a6 to keep everything guarded.', 'White takes Nxc3.'),
          7: stepNote('Develop knight to c6 to control d4 and e5.', 'Steady defense leaves White without compensation.', 'White plays Nf3.'),
        },
      }),
    ],
  },

  {
    id: 'sicilian-najdorf',
    eco: 'B90',
    name: 'Sicilian Najdorf',
    plainSubtitle: 'The grandmaster’s favorite fighting Sicilian',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    summary:
      'Use 5...a6 to stop White pieces from landing on b5 while preparing dynamic queenside expansion with ...b5 and ...e5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'najdorf-bg5',
        caseNumber: 1,
        title: 'Main Line (6.Bg5)',
        popularityLabel: 'Most common',
        popularityPct: 45,
        introSpoken: 'Case 1: White plays the aggressive bishop to g5. Anchor the center with e6.',
        opponentIdea: 'White prepares f4, Qf3, and O-O-O for a kingside storm.',
        movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bg5', 'e6'],
        stepNotes: {
          1: stepNote('Play c5.', 'Sicilian.', 'White plays Nf3.'),
          3: stepNote('Play d6.', 'Flexible.', 'White plays d4.'),
          5: stepNote('Capture cxd4.', 'Open c-file.', 'White plays Nxd4.'),
          7: stepNote('Attack e4 with Nf6.', 'Develop.', 'White plays Nc3.'),
          9: stepNote('Play pawn to a6 — the Najdorf! It stops Bb5 and prepares b5.', 'Flexible and ambitious.', 'White attacks with Bg5.'),
          11: stepNote('Play e6 to blunt the bishop’s pin and prepare Be7.', 'Solid Najdorf shield.', 'White plays f4.'),
        },
      }),
      makeCase({
        id: 'najdorf-be3',
        caseNumber: 2,
        title: 'English Attack (6.Be3)',
        popularityLabel: 'Popular',
        popularityPct: 35,
        introSpoken: 'Case 2: White sets up the English Attack with Be3. Counter with e5 or e6.',
        opponentIdea: 'White plans f3, Qd2, O-O-O, and g4.',
        movesSan: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5'],
        stepNotes: {
          1: stepNote('Play c5.', 'Sicilian.', 'White plays Nf3.'),
          3: stepNote('Play d6.', 'Solid.', 'White plays d4.'),
          5: stepNote('Take cxd4.', 'Trade.', 'White plays Nxd4.'),
          7: stepNote('Play Nf6.', 'Attack e4.', 'White plays Nc3.'),
          9: stepNote('Play a6.', 'Najdorf.', 'White plays Be3.'),
          11: stepNote('Kick the knight with e5! You take space and open your dark bishop.', 'White’s knight retreats to b3 or f3.', 'White plays Nb3.'),
        },
      }),
    ],
  },

  {
    id: 'french-defense',
    eco: 'C00',
    name: 'French Defense',
    plainSubtitle: 'Tough, counter-attacking pawn wall for Black',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'e6', 'd4', 'd5'],
    summary:
      'Build a tough central pawn chain with ...e6 and ...d5, then strike White’s center with ...c5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'french-advance',
        caseNumber: 1,
        title: 'Advance Variation (3.e5)',
        popularityLabel: 'Most common',
        popularityPct: 38,
        introSpoken:
          'Case 1: White pushes past you with e5. Attack the base of White’s pawn chain right away with c5!',
        opponentIdea: 'White grabs kingside space and cramps your knight from f6.',
        movesSan: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6'],
        stepNotes: {
          1: stepNote('Meet e4 with e6 to prepare a backed-up d5 push.', 'French Defense.', 'White plays d4.'),
          3: stepNote('Strike the center immediately with d5.', 'Challenges e4.', 'White advances e5.'),
          5: stepNote('Hit the base of White’s pawn chain with c5! Never let White rest comfortably.', 'Attacking d4 undermines the e5 pawn.', 'White supports d4 with c3.'),
          7: stepNote('Develop knight to c6 to add more pressure on d4.', 'Pile up on d4.', 'White plays Nf3.'),
          9: stepNote('Play queen to b6! You attack d4 a third time and eye b2.', 'Classic French counterplay.', 'White plays a3 or Be2.'),
        },
      }),
      makeCase({
        id: 'french-classical',
        caseNumber: 2,
        title: 'Classical / Paulsen (3.Nc3)',
        popularityLabel: 'Popular',
        popularityPct: 32,
        introSpoken:
          'Case 2: White defends e4 with knight to c3. Pin that knight with bishop to b4 or play Nf6.',
        opponentIdea: 'White keeps flexible central tension.',
        movesSan: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5'],
        stepNotes: {
          1: stepNote('Play e6.', 'French.', 'White plays d4.'),
          3: stepNote('Push d5.', 'Challenge e4.', 'White plays Nc3.'),
          5: stepNote('Play bishop to b4 (the Winawer)! You pin the knight and threaten dxe4.', 'Creates sharp asymmetrical tension.', 'White pushes e5.'),
          7: stepNote('Strike back immediately with c5!', 'Attack White’s center.', 'White plays a3.'),
        },
      }),
      makeCase({
        id: 'french-exchange',
        caseNumber: 3,
        title: 'Exchange Variation (3.exd5)',
        popularityLabel: 'Common',
        popularityPct: 20,
        introSpoken:
          'Case 3: White trades on d5. Take back with the e-pawn — your c8 bishop is free now!',
        opponentIdea: 'White seeks a calm, symmetrical game.',
        movesSan: ['e4', 'e6', 'd4', 'd5', 'exd5', 'exd5', 'Nf3', 'Bd6'],
        stepNotes: {
          1: stepNote('Play e6.', 'French.', 'White plays d4.'),
          3: stepNote('Play d5.', 'Center.', 'White exchanges exd5.'),
          5: stepNote('Recapture exd5. Your light-squared bishop can develop freely now.', 'Easy equality.', 'White plays Nf3.'),
          7: stepNote('Put your bishop on the active d6 square.', 'Aims toward White’s kingside.', 'White plays Bd3.'),
        },
      }),
      makeCase({
        id: 'french-tarrasch',
        caseNumber: 4,
        title: 'Tarrasch Variation (3.Nd2)',
        popularityLabel: 'Common',
        popularityPct: 10,
        introSpoken: 'Case 4: White defends with knight to d2 so you cannot pin it. Play c5 right away.',
        opponentIdea: 'White avoids the Winawer pin.',
        movesSan: ['e4', 'e6', 'd4', 'd5', 'Nd2', 'c5', 'exd5', 'exd5'],
        stepNotes: {
          1: stepNote('Play e6.', 'French.', 'White plays d4.'),
          3: stepNote('Play d5.', 'Center.', 'White plays Nd2.'),
          5: stepNote('Strike with c5! Since White’s knight blocks the c1 bishop, open the position.', 'Active counterplay.', 'White takes exd5.'),
          7: stepNote('Take back with exd5 or Qxd5 for open piece play.', 'Balanced and active.', 'White plays Ngf3.'),
        },
      }),
    ],
  },

  {
    id: 'caro-kann',
    eco: 'B12',
    name: 'Caro-Kann Defense',
    plainSubtitle: 'Super-reliable defense with an open path for your bishop',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['e4', 'c6', 'd4', 'd5'],
    summary:
      'Support ...d5 with ...c6 so your light-squared bishop comes out cleanly to f5 or g4.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'ck-advance',
        caseNumber: 1,
        title: 'Advance Variation (3.e5)',
        popularityLabel: 'Most common',
        popularityPct: 40,
        introSpoken:
          'Case 1: White pushes e5 to gain space. Bring your light-squared bishop right out to f5 before closing the door with e6!',
        opponentIdea: 'White takes space on the kingside.',
        movesSan: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6'],
        stepNotes: {
          1: stepNote('Meet e4 with pawn to c6 to prepare d5.', 'Unlike the French, c6 leaves your c8 bishop completely free.', 'White plays d4.'),
          3: stepNote('Push d5 to challenge White’s center.', 'Solid central strike.', 'White pushes e5.'),
          5: stepNote('Play bishop to f5! Get this bishop outside your pawn chain before playing e6.', 'This is the main reason players love the Caro-Kann.', 'White develops Nf3.'),
          7: stepNote('Now play e6 to build a rock-solid wall and prepare c5 later.', 'Your bishop on f5 stands proudly outside.', 'White plays Be2.'),
        },
      }),
      makeCase({
        id: 'ck-classical',
        caseNumber: 2,
        title: 'Classical Main Line (3.Nc3 dxe4)',
        popularityLabel: 'Popular',
        popularityPct: 35,
        introSpoken:
          'Case 2: White defends e4 with knight to c3. Trade on e4 and put your bishop on f5.',
        opponentIdea: 'White wants active piece control in the center.',
        movesSan: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],
        stepNotes: {
          1: stepNote('Play c6.', 'Caro-Kann.', 'White plays d4.'),
          3: stepNote('Play d5.', 'Center.', 'White plays Nc3.'),
          5: stepNote('Capture on e4.', 'Opens the diagonal for your bishop.', 'White recaptures Nxe4.'),
          7: stepNote('Develop bishop to f5, attacking the knight with tempo!', 'Smooth, classic development.', 'White retreats Ng3.'),
        },
      }),
      makeCase({
        id: 'ck-exchange',
        caseNumber: 3,
        title: 'Exchange Variation (3.exd5)',
        popularityLabel: 'Common',
        popularityPct: 25,
        introSpoken:
          'Case 3: White trades pawns on d5. Take back with the c-pawn and develop your pieces calmly.',
        opponentIdea: 'White aims for a clean, open game.',
        movesSan: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5', 'Bd3', 'Nc6'],
        stepNotes: {
          1: stepNote('Play c6.', 'Caro-Kann.', 'White plays d4.'),
          3: stepNote('Play d5.', 'Center.', 'White takes exd5.'),
          5: stepNote('Recapture with cxd5! You open the c-file for your rook.', 'Clean structure.', 'White plays Bd3.'),
          7: stepNote('Develop knight to c6, putting pressure on d4.', 'Follow with Nf6 and Bg4.', 'White plays c3.'),
        },
      }),
    ],
  },

  {
    id: 'scandinavian-defense',
    eco: 'B01',
    name: 'Scandinavian Defense',
    plainSubtitle: 'Direct move-one challenge to White’s king pawn',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5'],
    summary:
      'Challenge 1.e4 on move 1, tuck your queen safely onto a5, and enjoy simple, natural development.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'scandi-qa5',
        caseNumber: 1,
        title: 'Main Line Queen Retreat (3...Qa5)',
        popularityLabel: 'Most common',
        popularityPct: 58,
        introSpoken:
          'Case 1: White attacks your queen with knight to c3. Tuck your queen safely onto a5 where it pins the knight.',
        opponentIdea: 'White tries to gain time by chasing your queen.',
        movesSan: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6'],
        stepNotes: {
          1: stepNote('Strike e4 right away on move 1 with d5!', 'Direct and easy to learn.', 'White takes exd5.'),
          3: stepNote('Recapture with your queen on d5.', 'Remember to retreat safely next move.', 'White chases with Nc3.'),
          5: stepNote('Slide your queen to a5. It stays active, eyes the king, and avoids further attacks.', 'Next you will play c6 to give the queen a cozy retreat to c7.', 'White plays d4.'),
          7: stepNote('Develop knight to f6 to fight for the center.', 'Follow with Bf5 or Bg4 and e6.', 'White plays Nf3.'),
        },
      }),
      makeCase({
        id: 'scandi-nf6',
        caseNumber: 2,
        title: 'Modern Scandinavian (2...Nf6)',
        popularityLabel: 'Popular',
        popularityPct: 28,
        introSpoken:
          'Case 2: Instead of bringing out the queen early, recapture d5 with your knight on f6.',
        opponentIdea: 'White may try to hold the extra pawn with c4.',
        movesSan: ['e4', 'd5', 'exd5', 'Nf6', 'd4', 'Nxd5', 'Nf3', 'Bg4'],
        stepNotes: {
          1: stepNote('Play d5.', 'Scandinavian.', 'White takes exd5.'),
          3: stepNote('Develop knight to f6 to recapture d5 with a knight instead of the queen.', 'Avoids early queen chases.', 'White plays d4.'),
          5: stepNote('Take back on d5 with your knight.', 'Active central piece.', 'White plays Nf3.'),
          7: stepNote('Pin White’s knight with bishop to g4!', 'Active piece development.', 'White plays Be2.'),
        },
      }),
      makeCase({
        id: 'scandi-qd6',
        caseNumber: 3,
        title: 'Gubinsky-Melts (3...Qd6)',
        popularityLabel: 'Rare',
        popularityPct: 14,
        isRare: true,
        introSpoken: 'Case 3: Slide the queen back to d6 to keep an eye on the kingside.',
        opponentIdea: 'White develops rapidly.',
        movesSan: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qd6', 'd4', 'Nf6'],
        stepNotes: {
          1: stepNote('Play d5.', 'Scandinavian.', 'White takes exd5.'),
          3: stepNote('Take with Qxd5.', 'Center.', 'White plays Nc3.'),
          5: stepNote('Retreat to d6, eyeing both flanks.', 'Safe and flexible.', 'White plays d4.'),
          7: stepNote('Develop Nf6 and prepare c6 or a6.', 'Solid setup.', 'White plays Nf3.'),
        },
      }),
    ],
  },

  {
    id: 'kings-indian-defense',
    eco: 'E60',
    name: "King's Indian Defense",
    plainSubtitle: 'Dynamic kingside attack after letting White take space',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],
    summary:
      'Fianchetto your bishop on g7, castle safely, and strike back with ...e5 and a kingside pawn storm.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'kid-classical',
        caseNumber: 1,
        title: 'Classical Main Line (5.Nf3 O-O 6.Be2 e5)',
        popularityLabel: 'Most common',
        popularityPct: 52,
        introSpoken:
          'Case 1: White builds a broad center. Castle first, then strike back with e5!',
        opponentIdea: 'White wants to attack on the queenside with c5.',
        movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5'],
        stepNotes: {
          1: stepNote('Play knight to f6 to stop an immediate e4.', 'Hypermodern start.', 'White plays c4.'),
          3: stepNote('Play g6 to prepare your powerhouse dark-squared bishop on g7.', 'Fianchetto setup.', 'White plays Nc3.'),
          5: stepNote('Put your bishop on g7.', 'Aims right across the board.', 'White pushes e4.'),
          7: stepNote('Play d6 to stop e5 and prepare your own e5 push.', 'Essential central anchor.', 'White plays Nf3.'),
          9: stepNote('Castle kingside! Get your king safe first.', 'Ready for action.', 'White plays Be2.'),
          11: stepNote('Strike the center with e5! Now the King’s Indian battle begins.', 'If White pushes d5, you launch f5 on the kingside!', 'White plays O-O or d5.'),
        },
      }),
      makeCase({
        id: 'kid-samisch',
        caseNumber: 2,
        title: 'Sämisch Attack (5.f3)',
        popularityLabel: 'Popular',
        popularityPct: 28,
        introSpoken:
          'Case 2: White locks down g4 with f3. Castle and strike with c5 or e5.',
        opponentIdea: 'White plans Be3, Qd2, and O-O-O for a kingside pawn storm.',
        movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f3', 'O-O'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'KID.', 'White plays c4.'),
          3: stepNote('Play g6.', 'Fianchetto.', 'White plays Nc3.'),
          5: stepNote('Play Bg7.', 'Long diagonal.', 'White plays e4.'),
          7: stepNote('Play d6.', 'Hold e5.', 'White plays f3.'),
          9: stepNote('Castle kingside and get ready to break with e5 or c5.', 'Keep pieces coordinated.', 'White plays Be3.'),
        },
      }),
    ],
  },

  {
    id: 'nimzo-indian',
    eco: 'E20',
    name: 'Nimzo-Indian Defense',
    plainSubtitle: 'Pin White’s knight and dominate the dark squares',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
    summary:
      'Pin White’s c3 knight with ...Bb4 to fight for e4 and create flexible pawn structure imbalances.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'nimzo-rubinstein',
        caseNumber: 1,
        title: 'Rubinstein System (4.e3)',
        popularityLabel: 'Most common',
        popularityPct: 50,
        introSpoken: 'Case 1: White plays e3 calmly. Castle and strike the center with c5 or d5.',
        opponentIdea: 'White develops smoothly with Bd3 and Ne2.',
        movesSan: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O', 'Bd3', 'd5'],
        stepNotes: {
          1: stepNote('Play knight to f6.', 'Controls e4.', 'White plays c4.'),
          3: stepNote('Play e6 to open your bishop.', 'Prepares Bb4.', 'White plays Nc3.'),
          5: stepNote('Pin the knight with bishop to b4! You fight for control of e4.', 'Nimzo-Indian signature.', 'White plays e3.'),
          7: stepNote('Castle kingside early.', 'Safety first.', 'White plays Bd3.'),
          9: stepNote('Stake a claim in the center with d5.', 'Solid dark-square control.', 'White plays Nf3.'),
        },
      }),
      makeCase({
        id: 'nimzo-classical',
        caseNumber: 2,
        title: 'Classical (4.Qc2)',
        popularityLabel: 'Popular',
        popularityPct: 35,
        introSpoken: 'Case 2: White plays queen to c2 to avoid doubled pawns. Castle or strike with d5.',
        opponentIdea: 'White protects c3 with the queen to keep the bishop pair.',
        movesSan: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'Qc2', 'O-O', 'a3', 'Bxc3+'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'Nimzo.', 'White plays c4.'),
          3: stepNote('Play e6.', 'Solid.', 'White plays Nc3.'),
          5: stepNote('Pin with Bb4.', 'Fight for e4.', 'White plays Qc2.'),
          7: stepNote('Castle kingside.', 'Keep flexible.', 'White asks your bishop with a3.'),
          9: stepNote('Trade Bxc3+ and follow with b6 and d6.', 'Smooth development.', 'White recaptures Qxc3.'),
        },
      }),
    ],
  },

  {
    id: 'pirc-defense',
    eco: 'B07',
    name: 'Pirc Defense',
    plainSubtitle: 'Counter-attacking fianchetto defense against 1.e4',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6'],
    summary:
      'Invite White to build a pawn center first, then aim at it with ...Bg7, ...O-O, and ...c5 or ...e5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'pirc-classical',
        caseNumber: 1,
        title: 'Classical System (4.Nf3)',
        popularityLabel: 'Most common',
        popularityPct: 60,
        introSpoken: 'Case 1: White develops calmly. Put your bishop on g7 and castle.',
        opponentIdea: 'White builds smoothly with Be2 and O-O.',
        movesSan: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Nf3', 'Bg7', 'Be2', 'O-O'],
        stepNotes: {
          1: stepNote('Start with d6.', 'Flexible.', 'White plays d4.'),
          3: stepNote('Attack e4 with Nf6.', 'Develop.', 'White plays Nc3.'),
          5: stepNote('Play g6 to fianchetto.', 'Hypermodern.', 'White plays Nf3.'),
          7: stepNote('Place your bishop on g7.', 'Eyes d4.', 'White plays Be2.'),
          9: stepNote('Castle kingside and get ready for c5 or e5.', 'Safe king.', 'White castles.'),
        },
      }),
    ],
  },

  {
    id: 'dutch-defense',
    eco: 'A80',
    name: 'Dutch Defense',
    plainSubtitle: 'Unbalanced fight for e4 and kingside attack',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6'],
    summary:
      'Stop White’s smooth 1.d4 play on move 1 by fighting for e4 and preparing a kingside attack.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'dutch-leningrad',
        caseNumber: 1,
        title: 'Leningrad / Classical Setup (2.g3 Nf6)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken: 'Case 1: White fianchettos on g2. Develop your knight, play e6, and castle.',
        opponentIdea: 'White pressures the light squares with Bg2 and c4.',
        movesSan: ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6', 'Nf3', 'Be7', 'O-O', 'O-O'],
        stepNotes: {
          1: stepNote('Answer 1.d4 boldly with f5!', 'Seizes control of e4.', 'White plays g3.'),
          3: stepNote('Develop knight to f6 to guard e4.', 'Core Dutch move.', 'White plays Bg2.'),
          5: stepNote('Play e6 to keep your center solid.', 'Opens the f8 bishop.', 'White plays Nf3.'),
          7: stepNote('Play bishop to e7 and prepare castling.', 'Safe.', 'White castles.'),
          9: stepNote('Castle kingside! Next you can push d6 and Qe8-h5.', 'Dynamic kingside play.', 'White plays c4.'),
        },
      }),
    ],
  },

  {
    id: 'english-opening',
    eco: 'A10',
    name: 'English Opening',
    plainSubtitle: 'Control the center from the side with 1.c4',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['c4', 'e5', 'Nc3', 'Nf6'],
    summary:
      'Stake a claim on d5 with 1.c4, fianchetto on g2, and enjoy a flexible, strategic game.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'english-reversed-sicilian',
        caseNumber: 1,
        title: 'Reversed Sicilian (1...e5)',
        popularityLabel: 'Most common',
        popularityPct: 48,
        introSpoken: 'Case 1: Black pushes e5. Bring out knight to c3 and fianchetto your bishop to g2.',
        opponentIdea: 'Black builds a strong center and eyes kingside space.',
        movesSan: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2'],
        stepNotes: {
          0: stepNote('Open with c4! You control d5 from the flank.', 'Flexible opening.', 'Black plays e5.'),
          2: stepNote('Develop knight to c3 to lock down d5.', 'Controls d5 and e4.', 'Black plays Nf6.'),
          4: stepNote('Play g3 to aim your bishop down the long light-square diagonal.', 'Great synergy with c4 and Nc3.', 'Black pushes d5.'),
          6: stepNote('Trade your flank c-pawn for Black’s center d-pawn!', 'Like a Sicilian with an extra move.', 'Black plays Nxd5.'),
          8: stepNote('Put your bishop on g2 to put immediate pressure on Black’s knight.', 'Strong long diagonal.', 'Black defends with Be6 or Nb6.'),
        },
      }),
      makeCase({
        id: 'english-symmetrical',
        caseNumber: 2,
        title: 'Symmetrical English (1...c5)',
        popularityLabel: 'Popular',
        popularityPct: 36,
        introSpoken: 'Case 2: Black copies you with c5. Develop knights and fianchetto.',
        opponentIdea: 'Black mirrors your control of d4.',
        movesSan: ['c4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7'],
        stepNotes: {
          0: stepNote('Open with c4.', 'Flank.', 'Black plays c5.'),
          2: stepNote('Play Nc3.', 'Develop.', 'Black plays Nc6.'),
          4: stepNote('Play g3.', 'Fianchetto.', 'Black plays g6.'),
          6: stepNote('Play Bg2 and prepare Nf3 and O-O.', 'Clean setup.', 'Black plays Bg7.'),
        },
      }),
    ],
  },

  {
    id: 'reti-opening',
    eco: 'A04',
    name: 'Réti Opening',
    plainSubtitle: 'Flexible knight start attacking the center from afar',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['Nf3', 'd5', 'c4', 'e6', 'g3'],
    summary:
      'Develop your knight first, strike Black’s d5 pawn with c4, and fianchetto cleanly on g2.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'reti-main',
        caseNumber: 1,
        title: 'Réti vs 1...d5 (2.c4)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken: 'Case 1: Black takes the center with d5. Challenge it from the flank with c4!',
        opponentIdea: 'Black tries to hold d5 solidly.',
        movesSan: ['Nf3', 'd5', 'c4', 'e6', 'g3', 'Nf6', 'Bg2'],
        stepNotes: {
          0: stepNote('Develop knight to f3 first. You control e5 and d4 without committing pawns.', 'Ultra-flexible.', 'Black plays d5.'),
          2: stepNote('Strike at d5 from the flank with c4!', 'Signature Réti move.', 'Black supports with e6.'),
          4: stepNote('Play g3 to aim your bishop at d5.', 'Long-diagonal pressure.', 'Black plays Nf6.'),
          6: stepNote('Place your bishop on g2 and castle next.', 'Smooth hypermodern control.', 'Black plays Be7.'),
        },
      }),
    ],
  },

  {
    id: 'kings-gambit',
    eco: 'C30',
    name: "King's Gambit",
    plainSubtitle: 'Romantic, fearless sacrifice for a fast attack',
    category: 'Gambits',
    difficulty: 'Advanced',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'f4', 'exf4', 'Nf3'],
    summary:
      'Sacrifice the f-pawn on move 2 to open the f-file, build a huge center, and attack f7.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'kg-accepted',
        caseNumber: 1,
        title: "King's Gambit Accepted (2...exf4)",
        popularityLabel: 'Most common',
        popularityPct: 62,
        introSpoken: 'Case 1: Black grabs the f4 pawn. Play knight to f3 immediately to stop Qh4+!',
        opponentIdea: 'Black tries to hold the extra pawn on f4 with ...g5.',
        movesSan: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'g5', 'Bc4'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play f4, the bold King’s Gambit! You challenge e5 immediately.', 'Romantic chess.', 'Black takes exf4.'),
          4: stepNote('Play knight to f3 right away! This stops Black’s queen from checking on h4.', 'Always guard h4 first.', 'Black defends f4 with g5.'),
          6: stepNote('Bring your bishop to c4, eyeing f7 and preparing to castle!', 'Fast attack on the kingside.', 'Black plays Bg7 or g4.'),
        },
      }),
      makeCase({
        id: 'kg-falkbeer',
        caseNumber: 2,
        title: 'Falkbeer Countergambit (2...d5)',
        popularityLabel: 'Popular',
        popularityPct: 24,
        introSpoken: 'Case 2: Black counterattacks with d5. Take on d5 and keep developing.',
        opponentIdea: 'Black opens the center against your loosened kingside.',
        movesSan: ['e4', 'e5', 'f4', 'd5', 'exd5', 'e4', 'd3'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play f4.', 'King’s Gambit.', 'Black strikes with d5.'),
          4: stepNote('Capture on d5.', 'Do not take on e5!', 'Black pushes e4.'),
          6: stepNote('Challenge e4 immediately with d3.', 'Break open Black’s wedge.', 'Black plays Nf6.'),
        },
      }),
    ],
  },

  {
    id: 'evans-gambit',
    eco: 'C51',
    name: 'Evans Gambit',
    plainSubtitle: 'Sacrifice a wing pawn to build a crushing center',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4'],
    summary:
      'Give up the b4 pawn for free tempo against Black’s bishop, then storm the center with c3 and d4.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'evans-accepted',
        caseNumber: 1,
        title: 'Evans Gambit Accepted (4...Bxb4)',
        popularityLabel: 'Most common',
        popularityPct: 72,
        introSpoken: 'Case 1: Black takes the b4 pawn. Push c3 to chase the bishop again and prepare d4.',
        opponentIdea: 'Black accepts the pawn and tries to survive the central storm.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Attack.', 'Black plays Nc6.'),
          4: stepNote('Play Bc4.', 'Italian.', 'Black plays Bc5.'),
          6: stepNote('Launch b4, the Evans Gambit! Distract Black’s bishop.', 'Gains huge tempo.', 'Black captures Bxb4.'),
          8: stepNote('Push c3! Gain another tempo attacking the bishop.', 'Sets up d4.', 'Black retreats Ba5.'),
          10: stepNote('Strike with d4! Your pieces fly into the attack.', 'Castle next and enjoy open lines.', 'Black takes exd4.'),
        },
      }),
    ],
  },

  {
    id: 'stafford-gambit',
    eco: 'C42',
    name: 'Stafford Gambit',
    plainSubtitle: 'Tricky knight gambit packed with tactical traps',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6'],
    summary:
      'Sacrifice a pawn on e5 to unleash rapid bishop and queen threats against White’s king.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'stafford-main',
        caseNumber: 1,
        title: 'Main Trap Line (4.Nxc6 dxc6)',
        popularityLabel: 'Most common',
        popularityPct: 70,
        introSpoken: 'Case 1: White trades knights on c6. Take back with your d-pawn to unleash both bishops!',
        opponentIdea: 'White keeps the extra pawn and tries to consolidate.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5'],
        stepNotes: {
          1: stepNote('Play e5.', 'Center.', 'White plays Nf3.'),
          3: stepNote('Counterattack with Nf6.', 'Petroff start.', 'White takes Nxe5.'),
          5: stepNote('Play Nc6! Offer the pawn for fast piece energy.', 'Stafford Gambit.', 'White takes Nxc6.'),
          7: stepNote('Take back with dxc6! Open diagonals for your queen and bishop.', 'Always recapture with the d-pawn.', 'White plays d3.'),
          9: stepNote('Put your bishop on c5, aiming straight at f2! Watch out for Ng4 next.', 'Active attacking play.', 'White plays Be2.'),
        },
      }),
    ],
  },

  // Additional curated openings to exceed 30+ richly coached openings
  {
    id: 'fried-liver',
    eco: 'C57',
    name: 'Two Knights · Knight Attack',
    plainSubtitle: 'Target the weak f7 square with 4.Ng5',
    category: '1.e4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'],
    summary:
      'Team up your knight and bishop against f7 on move 4, forcing Black to defend sharply.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'knight-attack-d5',
        caseNumber: 1,
        title: 'Main Line (4...d5 5.exd5)',
        popularityLabel: 'Most common',
        popularityPct: 75,
        introSpoken: 'Case 1: Black blocks your bishop with d5. Capture on d5 right away.',
        opponentIdea: 'Black tries to cut off your bishop from f7.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5', 'Bb5+'],
        stepNotes: {
          0: stepNote('Play e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Play Nf3.', 'Attack.', 'Black plays Nc6.'),
          4: stepNote('Play Bc4.', 'Eye f7.', 'Black plays Nf6.'),
          6: stepNote('Jump knight to g5! You threaten Nxf7 and Bxf7+.', 'Direct tactical attack.', 'Black blocks with d5.'),
          8: stepNote('Capture on d5.', 'Keep up the pressure.', 'Black plays Na5 to chase your bishop.'),
          10: stepNote('Give check with bishop to b5+! Keep your extra pawn and stay active.', 'Strong initiative.', 'Black blocks with c6.'),
        },
      }),
    ],
  },

  {
    id: 'slav-defense',
    eco: 'D10',
    name: 'Slav Defense',
    plainSubtitle: 'Solid d5 support while keeping your c8 bishop free',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['d4', 'd5', 'c4', 'c6'],
    summary:
      'Defend d5 with ...c6 instead of ...e6 so your light-squared bishop can develop outside the pawns.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'slav-main',
        caseNumber: 1,
        title: 'Main Line Slav (3.Nf3 Nf6 4.Nc3 dxc4)',
        popularityLabel: 'Most common',
        popularityPct: 60,
        introSpoken: 'Case 1: White develops knights. Take on c4 and bring your bishop to f5.',
        opponentIdea: 'White plays a4 to stop ...b5.',
        movesSan: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5'],
        stepNotes: {
          1: stepNote('Play d5.', 'Center.', 'White plays c4.'),
          3: stepNote('Support d5 with c6.', 'Slav Defense.', 'White plays Nf3.'),
          5: stepNote('Develop Nf6.', 'Solid.', 'White plays Nc3.'),
          7: stepNote('Take dxc4 now that White’s knight is on c3.', 'Prepares Bf5.', 'White plays a4.'),
          9: stepNote('Bring your bishop out to f5 before playing e6!', 'Ideal Slav square.', 'White plays e3.'),
        },
      }),
    ],
  },

  {
    id: 'grunfeld-defense',
    eco: 'D80',
    name: 'Grünfeld Defense',
    plainSubtitle: 'Counter-attack White’s broad center with pieces',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5'],
    summary:
      'Let White build an impressive pawn center, then blast it apart with ...Bg7 and ...c5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'grunfeld-exchange',
        caseNumber: 1,
        title: 'Exchange Grünfeld (4.cxd5 Nxd5 5.e4)',
        popularityLabel: 'Most common',
        popularityPct: 64,
        introSpoken: 'Case 1: White trades on d5 and builds a big center. Trade knights and aim at d4 with c5.',
        opponentIdea: 'White wants to keep a massive central pawn duo.',
        movesSan: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5', 'e4', 'Nxc3', 'bxc3', 'Bg7'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'Controls e4.', 'White plays c4.'),
          3: stepNote('Play g6.', 'Fianchetto prep.', 'White plays Nc3.'),
          5: stepNote('Strike d5 immediately! That is the Grünfeld.', 'Active counterplay.', 'White takes cxd5.'),
          7: stepNote('Recapture Nxd5.', 'Central knight.', 'White pushes e4.'),
          9: stepNote('Trade Nxc3 so White’s center pawns become targets.', 'Follow with c5.', 'White takes bxc3.'),
          11: stepNote('Put your bishop on g7 aiming right at d4 and c3!', 'Next move is c5.', 'White plays Bc4.'),
        },
      }),
    ],
  },

  {
    id: 'alekhine-defense',
    eco: 'B02',
    name: "Alekhine's Defense",
    plainSubtitle: 'Lure White’s pawns forward, then attack them',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'Nf6', 'e5', 'Nd5'],
    summary:
      'Provoke White’s pawns to advance early, hoping they become overextended targets later.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'alekhine-modern',
        caseNumber: 1,
        title: 'Modern Line (2.e5 Nd5 3.d4 d6)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken: 'Case 1: White chases your knight with e5. Hop to d5 and chip away with d6.',
        opponentIdea: 'White grabs central space with pawns.',
        movesSan: ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'Nf3', 'Bg4'],
        stepNotes: {
          1: stepNote('Provoke e5 immediately with knight to f6!', 'Alekhine Defense.', 'White pushes e5.'),
          3: stepNote('Slide your knight to the central d5 outpost.', 'Hard to kick cleanly.', 'White plays d4.'),
          5: stepNote('Attack the e5 pawn right away with d6.', 'Forces White to make a choice.', 'White plays Nf3.'),
          7: stepNote('Develop bishop to g4 to pressure the f3 defender of d4.', 'Active piece play.', 'White plays Be2.'),
        },
      }),
    ],
  },

  {
    id: 'petroff-defense',
    eco: 'C42',
    name: "Petroff's Defense",
    plainSubtitle: 'Solid symmetrical counterattack against 2.Nf3',
    category: 'Defenses',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['e4', 'e5', 'Nf3', 'Nf6'],
    summary:
      'Ignore defending e5 passively and counterattack White’s e4 pawn right away with ...Nf6.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'petroff-main',
        caseNumber: 1,
        title: 'Classical Petroff (3.Nxe5 d6 4.Nf3 Nxe4)',
        popularityLabel: 'Most common',
        popularityPct: 68,
        introSpoken: 'Case 1: White captures e5. Always kick White’s knight with d6 BEFORE taking e4!',
        opponentIdea: 'White stays solid and seeks a slight structural edge.',
        movesSan: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5'],
        stepNotes: {
          1: stepNote('Play e5.', 'Center.', 'White plays Nf3.'),
          3: stepNote('Counterattack e4 with knight to f6.', 'Petroff.', 'White takes Nxe5.'),
          5: stepNote('Crucial trick: push d6 FIRST to kick the knight! Never play Nxe4 immediately.', 'Taking e4 right away loses to Qe2!', 'White retreats Nf3.'),
          7: stepNote('Now safely recapture the e4 pawn!', 'Material is equal.', 'White plays d4.'),
          9: stepNote('Plant a pawn on d5 to anchor your strong e4 knight.', 'Rock solid.', 'White plays Bd3.'),
        },
      }),
    ],
  },

  {
    id: 'philidor-defense',
    eco: 'C41',
    name: 'Philidor Defense',
    plainSubtitle: 'Sturdy, compact pawn support for e5',
    category: 'Defenses',
    difficulty: 'Beginner',
    recommendedSide: 'b',
    movesSan: ['e4', 'e5', 'Nf3', 'd6'],
    summary:
      'Back up your e5 pawn with ...d6, develop solidly, and aim for a flexible counterattack.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'philidor-hanham',
        caseNumber: 1,
        title: 'Hanham Setup (3.d4 Nf6)',
        popularityLabel: 'Most common',
        popularityPct: 62,
        introSpoken: 'Case 1: White strikes with d4. Counterattack e4 with knight to f6.',
        opponentIdea: 'White grabs central space.',
        movesSan: ['e4', 'e5', 'Nf3', 'd6', 'd4', 'Nf6', 'Nc3', 'Nbd7'],
        stepNotes: {
          1: stepNote('Play e5.', 'Center.', 'White plays Nf3.'),
          3: stepNote('Defend e5 solidly with d6.', 'Philidor Defense.', 'White plays d4.'),
          5: stepNote('Attack e4 with Nf6.', 'Active defense.', 'White plays Nc3.'),
          7: stepNote('Develop your other knight to d7 so e5 stays protected even after moves.', 'Follow with Be7 and O-O.', 'White plays Bc4.'),
        },
      }),
    ],
  },

  {
    id: 'benoni-defense',
    eco: 'A60',
    name: 'Modern Benoni',
    plainSubtitle: 'Sharp queenside majority vs central space',
    category: 'Defenses',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'e6'],
    summary:
      'Create an asymmetrical queenside pawn majority and unleash a dark-squared bishop on g7.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'benoni-main',
        caseNumber: 1,
        title: 'Modern Benoni (3.d5 e6)',
        popularityLabel: 'Most common',
        popularityPct: 70,
        introSpoken: 'Case 1: White gains space with d5. Trade on d5 with e6 and aim for b5!',
        opponentIdea: 'White builds a central e4-d5 wedge.',
        movesSan: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'e6', 'Nc3', 'exd5', 'cxd5', 'd6'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'Controls e4.', 'White plays c4.'),
          3: stepNote('Challenge d4 with c5.', 'Invites d5.', 'White advances d5.'),
          5: stepNote('Strike back with e6 to create an open e-file and queenside majority.', 'Signature Benoni.', 'White plays Nc3.'),
          7: stepNote('Capture exd5.', 'Asymmetrical structure.', 'White takes cxd5.'),
          9: stepNote('Play d6, then g6 and Bg7!', 'Pressures e4 and b2.', 'White plays e4.'),
        },
      }),
    ],
  },

  {
    id: 'birds-opening',
    eco: 'A02',
    name: "Bird's Opening",
    plainSubtitle: 'Reverse Dutch: grab control of e5 on move one',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['f4', 'd5', 'Nf3', 'Nf6', 'e3'],
    summary:
      'Stake an early claim on the e5 square with 1.f4, then develop smoothly toward a kingside attack.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'bird-classical',
        caseNumber: 1,
        title: 'Classical Setup (1...d5)',
        popularityLabel: 'Most common',
        popularityPct: 68,
        introSpoken: 'Case 1: Black stakes the center with d5. Guard e5 with knight to f3 and fianchetto on b2.',
        opponentIdea: 'Black builds a solid queen’s pawn structure.',
        movesSan: ['f4', 'd5', 'Nf3', 'Nf6', 'e3', 'g6', 'b3', 'Bg7', 'Bb2'],
        stepNotes: {
          0: stepNote('Open with f4! You grab control of e5 right away.', 'Bird’s Opening.', 'Black plays d5.'),
          2: stepNote('Develop knight to f3 to tighten your grip on e5.', 'Core piece.', 'Black plays Nf6.'),
          4: stepNote('Play e3 to prepare Be2 and b3.', 'Solid structure.', 'Black plays g6.'),
          6: stepNote('Play b3 so your dark-squared bishop can team up on e5 from b2.', 'Long diagonal synergy.', 'Black plays Bg7.'),
          8: stepNote('Place your bishop on b2! Both e5 and g7 are contested.', 'Active flank setup.', 'Black castles.'),
        },
      }),
    ],
  },

  {
    id: 'trompowsky-attack',
    eco: 'A45',
    name: 'Trompowsky Attack',
    plainSubtitle: 'Surprise 1...Nf6 with an immediate bishop pin',
    category: '1.d4 Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['d4', 'Nf6', 'Bg5'],
    summary:
      'Bypass heavy Indian theory on move 2 by threatening to double Black’s pawns with Bxf6.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'tromp-ne4',
        caseNumber: 1,
        title: 'Sharp Jump (2...Ne4)',
        popularityLabel: 'Most common',
        popularityPct: 50,
        introSpoken: 'Case 1: Black jumps their knight to e4 to chase your bishop. Drop back to f4 or h4.',
        opponentIdea: 'Black avoids doubled pawns and asks your bishop a question.',
        movesSan: ['d4', 'Nf6', 'Bg5', 'Ne4', 'Bf4', 'd5', 'e3'],
        stepNotes: {
          0: stepNote('Open with d4.', 'Center.', 'Black plays Nf6.'),
          2: stepNote('Play bishop to g5! Sidestep main-line d4 theory.', 'Trompowsky Attack.', 'Black jumps to e4.'),
          4: stepNote('Drop your bishop safely to f4.', 'Still very active.', 'Black plays d5.'),
          6: stepNote('Play e3 and f3 next to kick Black’s knight back.', 'Solid and clean.', 'Black plays c5.'),
        },
      }),
    ],
  },

  {
    id: 'torre-attack',
    eco: 'A46',
    name: 'Torre Attack',
    plainSubtitle: 'Pin Black’s knight on f6 with a calm pyramid',
    category: '1.d4 Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['d4', 'Nf6', 'Nf3', 'e6', 'Bg5'],
    summary:
      'A calm, reliable d4 cousin of the London System where your bishop pins Black’s knight on g5.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'torre-main',
        caseNumber: 1,
        title: 'Main Line Torre (3...Be7)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken: 'Case 1: Black breaks the pin with Be7. Support d4 with e3 and Nbd2.',
        opponentIdea: 'Black develops smoothly and aims for ...c5.',
        movesSan: ['d4', 'Nf6', 'Nf3', 'e6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nbd2'],
        stepNotes: {
          0: stepNote('Open with d4.', 'Center.', 'Black plays Nf6.'),
          2: stepNote('Play Nf3.', 'Develop.', 'Black plays e6.'),
          4: stepNote('Pin the knight with Bg5!', 'Torre Attack.', 'Black plays Be7.'),
          6: stepNote('Play e3 to complete your pawn support.', 'Solid pyramid.', 'Black castles.'),
          8: stepNote('Develop knight to d2 so you can play c3 and Bd3 cleanly.', 'Easy to play.', 'Black plays c5.'),
        },
      }),
    ],
  },

  {
    id: 'danish-gambit',
    eco: 'C21',
    name: 'Danish Gambit',
    plainSubtitle: 'Wild double-pawn sacrifice for blazing bishop attacks',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['e4', 'e5', 'd4', 'exd4', 'c3'],
    summary:
      'Sacrifice two pawns on c3 and b2 so your bishops aim directly at Black’s castled king.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'danish-accepted',
        caseNumber: 1,
        title: 'Double Gambit (3...dxc3 4.Bc4)',
        popularityLabel: 'Most common',
        popularityPct: 65,
        introSpoken: 'Case 1: Black takes on c3. Develop bishop to c4 — if Black takes b2, both your bishops roar!',
        opponentIdea: 'Black tries to grab material and return one pawn safely.',
        movesSan: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2'],
        stepNotes: {
          0: stepNote('Open with e4.', 'Center.', 'Black plays e5.'),
          2: stepNote('Strike immediately with d4.', 'Center game.', 'Black takes exd4.'),
          4: stepNote('Offer the c3 pawn for rapid development.', 'Danish Gambit.', 'Black takes dxc3.'),
          6: stepNote('Develop bishop to c4, pointing straight at f7.', 'Fast attack.', 'Black takes cxb2.'),
          8: stepNote('Recapture with Bxb2! Both bishops slash across the board.', 'Huge lead in development.', 'Black plays d5.'),
        },
      }),
    ],
  },

  {
    id: 'benko-gambit',
    eco: 'A57',
    name: 'Benko Gambit',
    plainSubtitle: 'Long-term queenside pressure for a flank pawn',
    category: 'Gambits',
    difficulty: 'Advanced',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5'],
    summary:
      'Sacrifice the b-pawn to open the a- and b-files permanently for your rooks and bishop.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'benko-accepted',
        caseNumber: 1,
        title: 'Benko Accepted (4.cxb5 a6)',
        popularityLabel: 'Most common',
        popularityPct: 72,
        introSpoken: 'Case 1: White takes on b5. Offer a second pawn with a6 to open both queenside files!',
        opponentIdea: 'White holds the extra pawn and defends the queenside.',
        movesSan: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'bxa6', 'g6'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'Center control.', 'White plays c4.'),
          3: stepNote('Push c5.', 'Challenge d4.', 'White pushes d5.'),
          5: stepNote('Launch b5, the Benko Gambit!', 'Sacrifice for open files.', 'White takes cxb5.'),
          7: stepNote('Play a6! When White takes back, your rook and bishop take over the a-file.', 'Long-term compensation.', 'White takes bxa6.'),
          9: stepNote('Play g6 to bring your bishop to g7 and eye White’s queenside.', 'Easy positional pressure.', 'White plays Nc3.'),
        },
      }),
    ],
  },

  {
    id: 'budapest-gambit',
    eco: 'A51',
    name: 'Budapest Gambit',
    plainSubtitle: 'Surprise counter-strike against 1.d4 2.c4',
    category: 'Gambits',
    difficulty: 'Intermediate',
    recommendedSide: 'b',
    movesSan: ['d4', 'Nf6', 'c4', 'e5'],
    summary:
      'Hit White’s center on move 2 with ...e5, aiming for fast piece play and kingside tricks.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'budapest-main',
        caseNumber: 1,
        title: 'Main Line (3.dxe5 Ng4)',
        popularityLabel: 'Most common',
        popularityPct: 75,
        introSpoken: 'Case 1: White takes on e5. Hop your knight to g4 to win the pawn back!',
        opponentIdea: 'White defends e5 with Bf4 and Nf3.',
        movesSan: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Bf4', 'Nc6'],
        stepNotes: {
          1: stepNote('Play Nf6.', 'Controls e4.', 'White plays c4.'),
          3: stepNote('Shock White with e5!', 'Budapest Gambit.', 'White captures dxe5.'),
          5: stepNote('Jump knight to g4, targeting the e5 pawn right back.', 'Active knight.', 'White guards e5 with Bf4.'),
          7: stepNote('Develop knight to c6 to pile onto e5!', 'Follow with Bb4+ and Qe7.', 'White plays Nf3.'),
        },
      }),
    ],
  },

  {
    id: 'english-symmetrical-alt',
    eco: 'A30',
    name: 'Symmetrical English',
    plainSubtitle: 'Balanced, deep strategic battle on both wings',
    category: 'Flank Openings',
    difficulty: 'Intermediate',
    recommendedSide: 'w',
    movesSan: ['c4', 'c5', 'Nf3', 'Nf6', 'Nc3'],
    summary:
      'Control the dark squares calmly, fianchetto on g2, and prepare a well-timed central d4 break.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'sym-eng-main',
        caseNumber: 1,
        title: 'Hedgehog / Fianchetto (3.Nc3 e6)',
        popularityLabel: 'Most common',
        popularityPct: 60,
        introSpoken: 'Case 1: Black keeps it flexible with e6. Fianchetto on g2 and prepare d4.',
        opponentIdea: 'Black plans a solid Hedgehog setup with ...b6 and ...Bb7.',
        movesSan: ['c4', 'c5', 'Nf3', 'Nf6', 'Nc3', 'e6', 'g3', 'b6', 'Bg2', 'Bb7'],
        stepNotes: {
          0: stepNote('Open with c4.', 'Flank.', 'Black plays c5.'),
          2: stepNote('Develop Nf3.', 'Flexible.', 'Black plays Nf6.'),
          4: stepNote('Play Nc3.', 'Controls d5.', 'Black plays e6.'),
          6: stepNote('Play g3.', 'Fianchetto.', 'Black plays b6.'),
          8: stepNote('Put your bishop on g2 and castle next.', 'Smooth setup.', 'Black plays Bb7.'),
        },
      }),
    ],
  },

  {
    id: 'kings-indian-attack',
    eco: 'A07',
    name: "King's Indian Attack",
    plainSubtitle: 'Universal attacking system for White',
    category: 'Flank Openings',
    difficulty: 'Beginner',
    recommendedSide: 'w',
    movesSan: ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'c6', 'O-O', 'Bg4', 'd3'],
    summary:
      'A flexible system where White castles early, plays d3 and e4, and launches a kingside pawn storm.',
    isCurated: true,
    cases: [
      makeCase({
        id: 'kia-main',
        caseNumber: 1,
        title: 'Setup vs 1...d5',
        popularityLabel: 'Most common',
        popularityPct: 70,
        introSpoken: 'Case 1: Fianchetto on g2, castle early, and play d3 to prepare e4.',
        opponentIdea: 'Black builds a solid Slav-like center.',
        movesSan: ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'c6', 'O-O', 'Bg4', 'd3'],
        stepNotes: {
          0: stepNote('Start with knight to f3.', 'Flexible.', 'Black plays d5.'),
          2: stepNote('Play g3.', 'Fianchetto.', 'Black plays Nf6.'),
          4: stepNote('Put bishop on g2.', 'Long diagonal.', 'Black plays c6.'),
          6: stepNote('Castle kingside.', 'Safety first.', 'Black plays Bg4.'),
          8: stepNote('Play d3 to get ready for Nbd2 and e4.', 'Signature KIA plan.', 'Black plays Nbd7.'),
        },
      }),
    ],
  },
];
