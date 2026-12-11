import React, { useEffect, useRef } from 'react';
import { PieceSetId, PlayerColor } from '../../types/chess';
import { PieceSvg, PieceType } from './PieceSvg';

interface PromotionDialogProps {
  isOpen: boolean;
  color: PlayerColor;
  pieceSet: PieceSetId;
  onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
  onCancel: () => void;
}

const PROMOTION_PIECES: Array<{ type: 'q' | 'r' | 'b' | 'n'; label: string }> = [
  { type: 'q', label: 'Queen' },
  { type: 'r', label: 'Rook' },
  { type: 'b', label: 'Bishop' },
  { type: 'n', label: 'Knight' },
];

export const PromotionDialog: React.FC<PromotionDialogProps> = ({
  isOpen,
  color,
  pieceSet,
  onSelect,
  onCancel,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="promotion-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto rounded-2xl border border-slate-700 bg-slate-900/95 p-5 text-slate-100 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-xs"
    >
      <h1
        id="promotion-dialog-title"
        className="mb-3 text-center text-sm font-semibold tracking-wide text-slate-200 uppercase"
      >
        Promote Pawn To
      </h1>
      <div className="grid grid-cols-4 gap-2.5">
        {PROMOTION_PIECES.map(({ type, label }, idx) => (
          <button
            key={type}
            type="button"
            autoFocus={idx === 0}
            onClick={() => onSelect(type)}
            aria-label={`Promote to ${label}`}
            className="flex h-16 w-16 flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 p-2 transition hover:border-emerald-500 hover:bg-slate-700/80 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <PieceSvg
              type={type as PieceType}
              color={color}
              pieceSet={pieceSet}
              className="h-10 w-10"
            />
            <span className="mt-0.5 text-[10px] font-medium text-slate-300">
              {label}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
};
