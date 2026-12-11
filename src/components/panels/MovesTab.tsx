import React from 'react';
import { MoveClassification, MoveRecord } from '../../types/chess';

interface MovesTabProps {
  moves: MoveRecord[];
  activePly: number;
  onSelectPly: (ply: number) => void;
}

const CLASSIFICATION_BADGE: Record<
  MoveClassification,
  { symbol: string; color: string; title: string }
> = {
  book: {
    symbol: '📖',
    color: 'text-sky-400',
    title: 'Book move',
  },
  good: {
    symbol: '✓',
    color: 'text-emerald-400',
    title: 'Good move',
  },
  inaccuracy: {
    symbol: '?!',
    color: 'text-amber-400',
    title: 'Slight slip (Technical term: Inaccuracy)',
  },
  mistake: {
    symbol: '?',
    color: 'text-orange-400',
    title: 'Mistake',
  },
  blunder: {
    symbol: '??',
    color: 'text-rose-400',
    title: 'Blunder',
  },
};

export const MovesTab: React.FC<MovesTabProps> = ({
  moves,
  activePly,
  onSelectPly,
}) => {
  if (moves.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-sm text-slate-400">
        <p className="font-medium text-slate-300">No moves played yet</p>
        <p className="mt-1 text-xs text-slate-500">
          Play a move on the board or select an opening from the left panel to begin.
        </p>
      </div>
    );
  }

  // Group moves into pairs (White + Black)
  const rows: Array<{
    moveNumber: number;
    white?: MoveRecord;
    black?: MoveRecord;
  }> = [];

  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  const renderMoveButton = (move?: MoveRecord) => {
    if (!move) return <div className="px-2 py-1" />;
    const isActive = activePly === move.ply;
    const badge = move.classification
      ? CLASSIFICATION_BADGE[move.classification]
      : null;

    return (
      <button
        type="button"
        onClick={() => onSelectPly(move.ply)}
        aria-current={isActive ? 'step' : undefined}
        className={`flex items-center justify-between rounded-md px-2 py-1 text-left font-mono text-xs transition ${
          isActive
            ? 'bg-emerald-500/20 font-semibold text-emerald-300 ring-1 ring-emerald-500/50'
            : 'text-slate-200 hover:bg-slate-800/80 dark:text-slate-200 light:text-slate-800'
        }`}
      >
        <span>{move.san}</span>
        {badge && (
          <span
            title={badge.title}
            className={`ml-1 text-[10px] font-bold ${badge.color}`}
          >
            {badge.symbol}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-1 p-2">
      <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-medium text-slate-400">
        <span>Click any move to inspect position</span>
        <button
          type="button"
          onClick={() => onSelectPly(0)}
          className={`rounded px-1.5 py-0.5 text-[11px] transition ${
            activePly === 0
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          Start
        </button>
      </div>
      <div className="divide-y divide-slate-800/60">
        {rows.map((row) => (
          <div
            key={row.moveNumber}
            className="grid grid-cols-[2.25rem_1fr_1fr] items-center gap-1 py-0.5"
          >
            <span className="pl-2 font-mono text-xs text-slate-500">
              {row.moveNumber}.
            </span>
            {renderMoveButton(row.white)}
            {renderMoveButton(row.black)}
          </div>
        ))}
      </div>
    </div>
  );
};
