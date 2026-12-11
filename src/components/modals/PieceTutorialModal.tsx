import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PieceSvg, PieceType } from '../board/PieceSvg';

interface PieceTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const PIECE_LESSONS: Array<{
  type: PieceType;
  name: string;
  square: string;
  rule: string;
}> = [
  {
    type: 'p',
    name: 'Pawn',
    square: 'e2',
    rule: 'Moves forward 1 square (or 2 squares on its very first move). Captures diagonally forward 1 square.',
  },
  {
    type: 'n',
    name: 'Knight',
    square: 'e4',
    rule: 'Jumps in an L-shape (2 squares in one direction, then 1 square sideways). The only piece that can hop over others!',
  },
  {
    type: 'b',
    name: 'Bishop',
    square: 'd4',
    rule: 'Slides diagonally as far as the path is open. Each bishop stays on either light or dark squares the whole game.',
  },
  {
    type: 'r',
    name: 'Rook',
    square: 'd4',
    rule: 'Slides straight up, down, left, or right as far as the path is clear.',
  },
  {
    type: 'q',
    name: 'Queen',
    square: 'd4',
    rule: 'The strongest piece! Combines the Rook and Bishop — slides straight or diagonally in any direction.',
  },
  {
    type: 'k',
    name: 'King',
    square: 'd4',
    rule: 'Steps 1 square in any direction. Protect your King at all costs — if it is trapped, the game ends!',
  },
];

function computeLessonTargets(type: PieceType, square: string): Set<string> {
  const f = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const r = RANKS.indexOf(square[1] as (typeof RANKS)[number]);
  const targets = new Set<string>();
  if (f < 0 || r < 0) return targets;

  const add = (nf: number, nr: number) => {
    if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
      targets.add(`${FILES[nf]}${RANKS[nr]}`);
    }
  };

  const slide = (dirs: Array<[number, number]>) => {
    for (const [df, dr] of dirs) {
      for (let step = 1; step < 8; step++) {
        add(f + df * step, r + dr * step);
      }
    }
  };

  if (type === 'p') {
    add(f, r - 1);
    if (r === 6) add(f, r - 2);
  } else if (type === 'n') {
    const jumps: Array<[number, number]> = [
      [1, 2], [2, 1], [-1, 2], [-2, 1],
      [1, -2], [2, -1], [-1, -2], [-2, -1],
    ];
    for (const [df, dr] of jumps) add(f + df, r + dr);
  } else if (type === 'b') {
    slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
  } else if (type === 'r') {
    slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
  } else if (type === 'q') {
    slide([
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1],
    ]);
  } else if (type === 'k') {
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (df !== 0 || dr !== 0) add(f + df, r + dr);
      }
    }
  }

  return targets;
}

export const PieceTutorialModal: React.FC<PieceTutorialModalProps> = ({
  isOpen,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    else if (!isOpen && d.open) d.close();
  }, [isOpen]);

  const lesson = PIECE_LESSONS[selectedIdx];

  const legalTargets = useMemo(
    () => computeLessonTargets(lesson.type, lesson.square),
    [lesson]
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="piece-tutorial-title"
      onClose={onClose}
      className="m-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h1 id="piece-tutorial-title" className="font-display text-base font-bold">
            How Chess Pieces Move
          </h1>
          <p className="text-xs text-slate-400">
            Tap any piece to see every square it can reach.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close piece tutorial"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Piece Selector */}
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {PIECE_LESSONS.map((item, idx) => (
          <button
            key={item.type}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`flex flex-col items-center rounded-xl border p-2 transition ${
              selectedIdx === idx
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <PieceSvg type={item.type} color="w" pieceSet="staunton" className="h-7 w-7" />
            <span className="mt-1 text-[10px] font-semibold">{item.name}</span>
          </button>
        ))}
      </div>

      {/* Mini 8x8 Board */}
      <div className="mx-auto mt-4 grid aspect-square w-full max-w-[270px] grid-cols-8 grid-rows-8 overflow-hidden rounded-xl border border-slate-700 shadow-lg">
        {RANKS.map((rank, rIdx) =>
          FILES.map((file, fIdx) => {
            const sq = `${file}${rank}`;
            const isLight = (rIdx + fIdx) % 2 === 0;
            const isOrigin = sq === lesson.square;
            const isTarget = legalTargets.has(sq);
            return (
              <div
                key={sq}
                className="relative flex items-center justify-center"
                style={{
                  backgroundColor: isLight ? '#EEEED2' : '#769656',
                }}
              >
                {isOrigin && (
                  <div className="h-[85%] w-[85%]">
                    <PieceSvg type={lesson.type} color="w" pieceSet="staunton" />
                  </div>
                )}
                {isTarget && (
                  <span className="h-3 w-3 rounded-full bg-emerald-600/80 ring-2 ring-white/70" />
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-200">
        <span className="font-bold text-emerald-400">{lesson.name}: </span>
        {lesson.rule}
      </div>
    </dialog>
  );
};
