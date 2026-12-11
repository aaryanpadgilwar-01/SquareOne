import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface ChessTermDef {
  id: string;
  label: string;
  aliases: string[];
  definition: string;
  diagram: {
    caption: string;
    squares: Array<{
      x: number;
      y: number;
      piece: string;
      color: 'w' | 'b';
    }>;
    arrow?: { x1: number; y1: number; x2: number; y2: number };
    highlight?: Array<{ x: number; y: number; tone: 'emerald' | 'amber' | 'rose' }>;
  };
}

const CHESS_TERMS: ChessTermDef[] = [
  {
    id: 'fork',
    label: 'Fork',
    aliases: ['fork', 'forks', 'forking'],
    definition:
      'One piece attacks two or more enemy pieces at the same time — especially deadly with a knight!',
    diagram: {
      caption: 'Knight on c7 forks the King on e8 and Rook on a8.',
      squares: [
        { x: 0, y: 0, piece: '♜', color: 'b' },
        { x: 3, y: 0, piece: '♚', color: 'b' },
        { x: 1, y: 1, piece: '♘', color: 'w' },
      ],
      highlight: [
        { x: 0, y: 0, tone: 'rose' },
        { x: 3, y: 0, tone: 'rose' },
        { x: 1, y: 1, tone: 'emerald' },
      ],
    },
  },
  {
    id: 'pin',
    label: 'Pin',
    aliases: ['pin', 'pins', 'pinned'],
    definition:
      'An attacking piece traps an enemy piece in front of a more valuable piece (like the King or Queen) so it cannot safely move.',
    diagram: {
      caption: 'Bishop pins the Knight against the King behind it.',
      squares: [
        { x: 3, y: 0, piece: '♚', color: 'b' },
        { x: 2, y: 1, piece: '♞', color: 'b' },
        { x: 0, y: 3, piece: '♗', color: 'w' },
      ],
      arrow: { x1: 0, y1: 3, x2: 3, y2: 0 },
      highlight: [{ x: 2, y: 1, tone: 'amber' }],
    },
  },
  {
    id: 'castling',
    label: 'Castling',
    aliases: ['castle', 'castles', 'castling'],
    definition:
      'A special king-and-rook move that tucks your King behind protective pawns while bringing your Rook toward the center.',
    diagram: {
      caption: 'King slides two squares toward the Rook, and the Rook hops over.',
      squares: [
        { x: 0, y: 3, piece: '♔', color: 'w' },
        { x: 3, y: 3, piece: '♖', color: 'w' },
      ],
      arrow: { x1: 0, y1: 3, x2: 2, y2: 3 },
      highlight: [{ x: 2, y: 3, tone: 'emerald' }],
    },
  },
  {
    id: 'gambit',
    label: 'Gambit',
    aliases: ['gambit', 'gambits'],
    definition:
      'Offering a pawn (or piece) on purpose in the opening to gain faster piece development, open lines, or an attack.',
    diagram: {
      caption: 'Giving up a wing pawn to open lines against the enemy King.',
      squares: [
        { x: 1, y: 1, piece: '♟', color: 'b' },
        { x: 2, y: 2, piece: '♙', color: 'w' },
        { x: 0, y: 3, piece: '♗', color: 'w' },
      ],
      arrow: { x1: 2, y1: 2, x2: 1, y2: 1 },
      highlight: [{ x: 1, y: 1, tone: 'amber' }],
    },
  },
  {
    id: 'tempo',
    label: 'Tempo',
    aliases: ['tempo'],
    definition:
      'A single turn or move gained by attacking an enemy piece while improving your own position.',
    diagram: {
      caption: 'Developing with an attack forces your opponent to spend a turn retreating.',
      squares: [
        { x: 2, y: 1, piece: '♛', color: 'b' },
        { x: 1, y: 3, piece: '♘', color: 'w' },
      ],
      arrow: { x1: 1, y1: 3, x2: 2, y2: 1 },
      highlight: [{ x: 2, y: 1, tone: 'emerald' }],
    },
  },
  {
    id: 'fianchetto',
    label: 'Fianchetto',
    aliases: ['fianchetto', 'fianchettos', 'fianchettoed'],
    definition:
      'Placing your bishop on the long diagonal (g2, b2, g7, or b7) behind a pushed knight pawn so it controls the center from afar.',
    diagram: {
      caption: 'Bishop on g2 slices cleanly across the entire board.',
      squares: [
        { x: 2, y: 2, piece: '♙', color: 'w' },
        { x: 2, y: 3, piece: '♗', color: 'w' },
        { x: 3, y: 3, piece: '♙', color: 'w' },
      ],
      arrow: { x1: 2, y1: 3, x2: 0, y2: 1 },
    },
  },
  {
    id: 'center',
    label: 'Center',
    aliases: ['center', 'central', 'middle'],
    definition:
      'The four middle squares (e4, d4, e5, d5). Controlling the center gives your pieces maximum reach and mobility.',
    diagram: {
      caption: 'Control e4, d4, e5, d5 to dominate the board.',
      squares: [
        { x: 1, y: 2, piece: '♙', color: 'w' },
        { x: 2, y: 2, piece: '♙', color: 'w' },
      ],
      highlight: [
        { x: 1, y: 1, tone: 'emerald' },
        { x: 2, y: 1, tone: 'emerald' },
        { x: 1, y: 2, tone: 'emerald' },
        { x: 2, y: 2, tone: 'emerald' },
      ],
    },
  },
  {
    id: 'development',
    label: 'Development',
    aliases: ['develop', 'develops', 'developing', 'development'],
    definition:
      'Moving your knights, bishops, and rooks off their starting squares into active positions where they control the board.',
    diagram: {
      caption: 'Bring knights and bishops out toward the center early.',
      squares: [
        { x: 2, y: 2, piece: '♘', color: 'w' },
        { x: 1, y: 2, piece: '♗', color: 'w' },
      ],
      arrow: { x1: 3, y1: 3, x2: 2, y2: 2 },
    },
  },
  {
    id: 'inaccuracy',
    label: 'Slight Slip (Inaccuracy)',
    aliases: ['inaccuracy', 'slip'],
    definition:
      'A move that is playable and does not lose immediately, but gives up a bit of your advantage compared to the best move.',
    diagram: {
      caption: 'A minor detour — keep an eye out for more active squares.',
      squares: [{ x: 1, y: 2, piece: '♘', color: 'w' }],
      highlight: [{ x: 1, y: 2, tone: 'amber' }],
    },
  },
];

const TERM_LOOKUP = new Map<string, ChessTermDef>();
for (const term of CHESS_TERMS) {
  for (const alias of term.aliases) {
    TERM_LOOKUP.set(alias.toLowerCase(), term);
  }
}

const MiniBoardDiagram: React.FC<{ diagram: ChessTermDef['diagram'] }> = ({
  diagram,
}) => {
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const isLight = (x + y) % 2 === 0;
      const hl = diagram.highlight?.find((h) => h.x === x && h.y === y);
      const piece = diagram.squares.find((s) => s.x === x && s.y === y);
      const hlBg =
        hl?.tone === 'rose'
          ? 'bg-rose-500/45'
          : hl?.tone === 'amber'
            ? 'bg-amber-400/45'
            : hl?.tone === 'emerald'
              ? 'bg-emerald-500/45'
              : '';

      cells.push(
        <div
          key={`${x}-${y}`}
          className="relative flex items-center justify-center text-lg leading-none select-none"
          style={{
            backgroundColor: isLight ? '#EEEED2' : '#769656',
          }}
        >
          {hlBg && <span className={`absolute inset-0 ${hlBg}`} />}
          {piece && (
            <span
              className={`relative z-10 font-bold ${
                piece.color === 'w'
                  ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]'
                  : 'text-slate-900'
              }`}
            >
              {piece.piece}
            </span>
          )}
        </div>
      );
    }
  }

  return (
    <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-slate-700/80 bg-slate-950/70 p-2">
      <div className="relative grid h-20 w-20 shrink-0 grid-cols-4 grid-rows-4 overflow-hidden rounded border border-slate-700">
        {cells}
        {diagram.arrow && (
          <svg
            viewBox="0 0 400 400"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="mini-arrow"
                markerWidth="4"
                markerHeight="4"
                refX="2.2"
                refY="2"
                orient="auto"
              >
                <polygon points="0 0, 4 2, 0 4" fill="#10b981" />
              </marker>
            </defs>
            <line
              x1={(diagram.arrow.x1 + 0.5) * 100}
              y1={(diagram.arrow.y1 + 0.5) * 100}
              x2={(diagram.arrow.x2 + 0.5) * 100}
              y2={(diagram.arrow.y2 + 0.5) * 100}
              stroke="#10b981"
              strokeWidth="18"
              strokeLinecap="round"
              markerEnd="url(#mini-arrow)"
            />
          </svg>
        )}
      </div>
      <p className="text-[11px] leading-snug text-slate-300">
        {diagram.caption}
      </p>
    </div>
  );
};

interface InteractiveTextProps {
  text: string;
  activeWordIndex?: number | null;
}

export const InteractiveText: React.FC<InteractiveTextProps> = ({
  text,
  activeWordIndex = null,
}) => {
  const [openTerm, setOpenTerm] = useState<ChessTermDef | null>(null);
  const tokens = text.split(/\s+/).filter(Boolean);

  return (
    <div className="relative">
      <p className="text-sm leading-relaxed text-slate-100 sm:text-[15px]">
        {tokens.map((token, idx) => {
          const stripped = token.replace(/^[("'“]+|[.,!?;:)"'”]+$/g, '').toLowerCase();
          const term = TERM_LOOKUP.get(stripped);
          const isSpokenActive =
            activeWordIndex !== null && idx === activeWordIndex;
          const isSpokenPast =
            activeWordIndex !== null && idx < activeWordIndex;

          const wordClass = isSpokenActive
            ? 'rounded bg-emerald-400/25 px-0.5 text-emerald-200 underline decoration-emerald-400 decoration-2 underline-offset-4 transition-colors'
            : isSpokenPast
              ? 'text-slate-100'
              : activeWordIndex !== null
                ? 'text-slate-400 transition-colors'
                : 'text-slate-100';

          if (term) {
            return (
              <React.Fragment key={`${idx}-${token}`}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenTerm((prev) =>
                      prev?.id === term.id ? null : term
                    )
                  }
                  className={`inline cursor-pointer border-b border-dotted border-sky-400/80 font-semibold text-sky-300 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSpokenActive ? 'bg-emerald-400/25 rounded px-0.5' : ''
                  }`}
                >
                  {token}
                </button>{' '}
              </React.Fragment>
            );
          }

          return (
            <React.Fragment key={`${idx}-${token}`}>
              <span className={wordClass}>{token}</span>{' '}
            </React.Fragment>
          );
        })}
      </p>

      {openTerm && (
        <div
          role="note"
          className="mt-2.5 rounded-xl border border-sky-500/40 bg-slate-900/95 p-3 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{openTerm.label}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpenTerm(null)}
              aria-label="Close term explanation"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {openTerm.definition}
          </p>
          <MiniBoardDiagram diagram={openTerm.diagram} />
        </div>
      )}
    </div>
  );
};
