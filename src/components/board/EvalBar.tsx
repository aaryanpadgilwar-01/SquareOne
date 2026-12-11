import React from 'react';
import { PlayerColor } from '../../types/chess';

interface EvalBarProps {
  winPctWhite: number; // 0 to 100
  scoreCp?: number;
  scoreMate?: number;
  orientation: PlayerColor;
  isLoading?: boolean;
}

export function formatEvalLabel(scoreCp?: number, scoreMate?: number): string {
  if (scoreMate !== undefined) {
    return `${scoreMate > 0 ? '+' : '-'}M${Math.abs(scoreMate)}`;
  }
  if (scoreCp === undefined) return '0.0';
  const pawns = scoreCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  winPctWhite,
  scoreCp,
  scoreMate,
  orientation,
  isLoading = false,
}) => {
  const clampedWhite = Math.min(98, Math.max(2, winPctWhite));
  const whiteHeightPct = clampedWhite;
  const label = formatEvalLabel(scoreCp, scoreMate);
  const whiteAdvantage =
    scoreMate !== undefined ? scoreMate > 0 : (scoreCp ?? 0) >= 0;

  return (
    <div
      className="relative flex h-full w-7 shrink-0 flex-col overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900 shadow-inner sm:w-8"
      role="meter"
      aria-label="Engine evaluation bar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedWhite)}
      aria-valuetext={`White win probability ${Math.round(clampedWhite)}%, evaluation ${label}`}
    >
      {/* Visual stacked bar: orientation 'w' puts Black on top, White on bottom */}
      <div
        className={`flex h-full w-full ${
          orientation === 'w' ? 'flex-col' : 'flex-col-reverse'
        }`}
      >
        <div
          className="w-full bg-slate-900 transition-all duration-300 ease-out"
          style={{ height: `${100 - whiteHeightPct}%` }}
        />
        <div
          className="w-full bg-slate-100 transition-all duration-300 ease-out"
          style={{ height: `${whiteHeightPct}%` }}
        />
      </div>

      {/* Eval label */}
      <span
        className={`pointer-events-none absolute inset-x-0 text-center text-[10px] font-bold tracking-tight ${
          whiteAdvantage
            ? orientation === 'w'
              ? 'bottom-1.5 text-slate-900'
              : 'top-1.5 text-slate-900'
            : orientation === 'w'
              ? 'top-1.5 text-slate-100'
              : 'bottom-1.5 text-slate-100'
        }`}
      >
        {isLoading ? '…' : label}
      </span>
    </div>
  );
};
