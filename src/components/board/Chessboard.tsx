import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Chess, Square } from 'chess.js';
import {
  ArrowOverlay,
  BoardThemeId,
  HintLevel,
  PieceSetId,
  PlayerColor,
} from '../../types/chess';
import { BOARD_THEMES } from './boardThemes';
import { PieceSvg, PieceType } from './PieceSvg';
import { PromotionDialog } from './PromotionDialog';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const PIECE_NAMES: Record<PieceType, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

interface ChessboardProps {
  fen: string;
  orientation: PlayerColor;
  boardTheme: BoardThemeId;
  pieceSet: PieceSetId;
  showCoordinates?: boolean;
  interactive?: boolean;
  allowedSide?: PlayerColor | 'both';
  lastMove?: { from: string; to: string } | null;
  arrows?: ArrowOverlay[];
  highlightSquare?: string | null;
  hintMove?: { from: string; to: string } | null;
  hintLevel?: HintLevel;
  feedbackFlash?: {
    square: string;
    kind: 'correct' | 'wrong';
    nonce: number;
  } | null;
  onMove: (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => boolean;
}

interface DragState {
  from: Square;
  pieceType: PieceType;
  pieceColor: PlayerColor;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isDragging: boolean;
}

interface PendingPromotion {
  from: Square;
  to: Square;
  color: PlayerColor;
}

export const Chessboard: React.FC<ChessboardProps> = ({
  fen,
  orientation,
  boardTheme,
  pieceSet,
  showCoordinates = true,
  interactive = true,
  allowedSide = 'both',
  lastMove = null,
  arrows = [],
  highlightSquare = null,
  hintMove = null,
  hintLevel = 'off',
  feedbackFlash = null,
  onMove,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoverSquare, setHoverSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] =
    useState<PendingPromotion | null>(null);
  const skipNextAnimRef = useRef(false);
  const prevFenRef = useRef(fen);
  const [animState, setAnimState] = useState<{
    pieces: Record<string, { dxPct: number; dyPct: number }>;
    glide: boolean;
  }>({ pieces: {}, glide: false });

  const theme = BOARD_THEMES[boardTheme];

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const turn = game.turn();
  const isCheck = game.inCheck();

  const boardGrid = useMemo(() => game.board(), [game]);

  const orderedRanks = useMemo(
    () => (orientation === 'w' ? [...RANKS] : [...RANKS].reverse()),
    [orientation]
  );

  const orderedFiles = useMemo(
    () => (orientation === 'w' ? [...FILES] : [...FILES].reverse()),
    [orientation]
  );

  const legalMovesForSelected = useMemo(() => {
    const activeSquare = dragState?.isDragging ? dragState.from : selectedSquare;
    if (!activeSquare || !interactive) return new Map<Square, { isCapture: boolean; isPromotion: boolean }>();
    const moves = game.moves({ square: activeSquare, verbose: true });
    const map = new Map<Square, { isCapture: boolean; isPromotion: boolean }>();
    for (const m of moves) {
      map.set(m.to, {
        isCapture: Boolean(m.captured) || m.flags.includes('e'),
        isPromotion: Boolean(m.promotion),
      });
    }
    return map;
  }, [dragState, selectedSquare, interactive, game]);

  const canControlPiece = useCallback(
    (pieceColor: PlayerColor): boolean => {
      if (!interactive) return false;
      if (pieceColor !== turn) return false;
      if (allowedSide !== 'both' && pieceColor !== allowedSide) return false;
      return true;
    },
    [interactive, turn, allowedSide]
  );

  const attemptMove = useCallback(
    (from: Square, to: Square) => {
      if (from === to) return false;
      const moves = game.moves({ square: from, verbose: true });
      const matching = moves.filter((m) => m.to === to);
      if (matching.length === 0) return false;

      if (matching.some((m) => m.promotion)) {
        const piece = game.get(from);
        setPendingPromotion({
          from,
          to,
          color: piece?.color ?? turn,
        });
        setSelectedSquare(null);
        return true;
      }

      const moved = onMove(from, to);
      if (moved) {
        setSelectedSquare(null);
      }
      return moved;
    },
    [game, onMove, turn]
  );

  const squareFromClientPoint = useCallback(
    (clientX: number, clientY: number): Square | null => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const col = Math.min(
        7,
        Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8))
      );
      const row = Math.min(
        7,
        Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8))
      );
      const file = orderedFiles[col];
      const rank = orderedRanks[row];
      return `${file}${rank}` as Square;
    },
    [orderedFiles, orderedRanks]
  );

  useLayoutEffect(() => {
    if (prevFenRef.current === fen) return;
    prevFenRef.current = fen;

    if (skipNextAnimRef.current) {
      skipNextAnimRef.current = false;
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !lastMove) {
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    const calcDelta = (fromSq: string, toSq: string) => {
      const fromCol = orderedFiles.indexOf(fromSq[0] as (typeof FILES)[number]);
      const fromRow = orderedRanks.indexOf(fromSq[1] as (typeof RANKS)[number]);
      const toCol = orderedFiles.indexOf(toSq[0] as (typeof FILES)[number]);
      const toRow = orderedRanks.indexOf(toSq[1] as (typeof RANKS)[number]);
      if (fromCol === -1 || fromRow === -1 || toCol === -1 || toRow === -1) {
        return null;
      }
      return {
        dxPct: (fromCol - toCol) * 100,
        dyPct: (fromRow - toRow) * 100,
      };
    };

    const nextPieces: Record<string, { dxPct: number; dyPct: number }> = {};
    const mainDelta = calcDelta(lastMove.from, lastMove.to);
    if (mainDelta) {
      nextPieces[lastMove.to] = mainDelta;
    }

    // Animate castling rook simultaneously when king moves 2 squares
    const castleRookMoves: Record<string, { from: string; to: string }> = {
      'e1-g1': { from: 'h1', to: 'f1' },
      'e1-c1': { from: 'a1', to: 'd1' },
      'e8-g8': { from: 'h8', to: 'f8' },
      'e8-c8': { from: 'a8', to: 'd8' },
    };
    const rookPair = castleRookMoves[`${lastMove.from}-${lastMove.to}`];
    if (rookPair) {
      const rookPiece = game.get(rookPair.to as Square);
      if (rookPiece?.type === 'r') {
        const rookDelta = calcDelta(rookPair.from, rookPair.to);
        if (rookDelta) {
          nextPieces[rookPair.to] = rookDelta;
        }
      }
    }

    if (Object.keys(nextPieces).length === 0) {
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    setAnimState({ pieces: nextPieces, glide: false });
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setAnimState({ pieces: nextPieces, glide: true });
      });
    });

    const timer = window.setTimeout(() => {
      setAnimState({ pieces: {}, glide: false });
    }, 230);

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [fen, lastMove, orderedFiles, orderedRanks, game]);

  const handleSquarePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    sq: Square
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!interactive) return;

    const piece = game.get(sq);

    // If a piece is already selected and user clicks a legal destination square
    if (selectedSquare && legalMovesForSelected.has(sq)) {
      attemptMove(selectedSquare, sq);
      return;
    }

    if (piece && canControlPiece(piece.color)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragState({
        from: sq,
        pieceType: piece.type as PieceType,
        pieceColor: piece.color,
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
        isDragging: false,
      });
    } else {
      setSelectedSquare(null);
    }
  };

  const handleSquarePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const movedEnough = dragState.isDragging || Math.hypot(dx, dy) >= 6;
    const targetSq = squareFromClientPoint(e.clientX, e.clientY);

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            currentX: e.clientX,
            currentY: e.clientY,
            isDragging: movedEnough,
          }
        : null
    );
    setHoverSquare(movedEnough ? targetSq : null);
  };

  const handleSquarePointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    sq: Square
  ) => {
    if (!dragState) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dragState.isDragging) {
      const dropSq = squareFromClientPoint(e.clientX, e.clientY);
      if (dropSq && dropSq !== dragState.from) {
        skipNextAnimRef.current = true;
        attemptMove(dragState.from, dropSq);
      } else {
        setSelectedSquare(dragState.from);
      }
    } else {
      // Treat as click-to-select / toggle
      setSelectedSquare((prev) => (prev === sq ? null : sq));
    }

    setDragState(null);
    setHoverSquare(null);
  };

  const handleSquareKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number,
    sq: Square
  ) => {
    let nextRow = rowIdx;
    let nextCol = colIdx;

    switch (e.key) {
      case 'ArrowUp':
        nextRow = Math.max(0, rowIdx - 1);
        break;
      case 'ArrowDown':
        nextRow = Math.min(7, rowIdx + 1);
        break;
      case 'ArrowLeft':
        nextCol = Math.max(0, colIdx - 1);
        break;
      case 'ArrowRight':
        nextCol = Math.min(7, colIdx + 1);
        break;
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (selectedSquare && legalMovesForSelected.has(sq)) {
          attemptMove(selectedSquare, sq);
        } else {
          const piece = game.get(sq);
          if (piece && canControlPiece(piece.color)) {
            setSelectedSquare((prev) => (prev === sq ? null : sq));
          } else {
            setSelectedSquare(null);
          }
        }
        return;
      }
      case 'Escape':
        setSelectedSquare(null);
        return;
      default:
        return;
    }

    e.preventDefault();
    const targetSq = `${orderedFiles[nextCol]}${orderedRanks[nextRow]}`;
    const targetBtn = boardRef.current?.querySelector<HTMLButtonElement>(
      `[data-square="${targetSq}"]`
    );
    targetBtn?.focus();
  };

  const squareCenterCoord = useCallback(
    (sq: string): { x: number; y: number } | null => {
      if (sq.length !== 2) return null;
      const file = sq[0] as (typeof FILES)[number];
      const rank = sq[1] as (typeof RANKS)[number];
      const colIdx = orderedFiles.indexOf(file);
      const rowIdx = orderedRanks.indexOf(rank);
      if (colIdx === -1 || rowIdx === -1) return null;
      return {
        x: (colIdx + 0.5) * 100,
        y: (rowIdx + 0.5) * 100,
      };
    },
    [orderedFiles, orderedRanks]
  );

  useLayoutEffect(() => {
    if (prevFenRef.current === fen) return;
    prevFenRef.current = fen;

    if (skipNextAnimRef.current) {
      skipNextAnimRef.current = false;
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !lastMove) {
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    const calcDelta = (fromSq: string, toSq: string) => {
      const fromCol = orderedFiles.indexOf(fromSq[0] as (typeof FILES)[number]);
      const fromRow = orderedRanks.indexOf(fromSq[1] as (typeof RANKS)[number]);
      const toCol = orderedFiles.indexOf(toSq[0] as (typeof FILES)[number]);
      const toRow = orderedRanks.indexOf(toSq[1] as (typeof RANKS)[number]);
      if (fromCol === -1 || fromRow === -1 || toCol === -1 || toRow === -1) {
        return null;
      }
      return {
        dxPct: (fromCol - toCol) * 100,
        dyPct: (fromRow - toRow) * 100,
      };
    };

    const nextPieces: Record<string, { dxPct: number; dyPct: number }> = {};
    const mainDelta = calcDelta(lastMove.from, lastMove.to);
    if (mainDelta) {
      nextPieces[lastMove.to] = mainDelta;
    }

    // Animate castling rook simultaneously when king moves 2 squares
    const castleRookMoves: Record<string, { from: string; to: string }> = {
      'e1-g1': { from: 'h1', to: 'f1' },
      'e1-c1': { from: 'a1', to: 'd1' },
      'e8-g8': { from: 'h8', to: 'f8' },
      'e8-c8': { from: 'a8', to: 'd8' },
    };
    const rookPair = castleRookMoves[`${lastMove.from}-${lastMove.to}`];
    if (rookPair) {
      const rookPiece = game.get(rookPair.to as Square);
      if (rookPiece?.type === 'r') {
        const rookDelta = calcDelta(rookPair.from, rookPair.to);
        if (rookDelta) {
          nextPieces[rookPair.to] = rookDelta;
        }
      }
    }

    if (Object.keys(nextPieces).length === 0) {
      setAnimState({ pieces: {}, glide: false });
      return;
    }

    setAnimState({ pieces: nextPieces, glide: false });
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setAnimState({ pieces: nextPieces, glide: true });
      });
    });

    const timer = window.setTimeout(() => {
      setAnimState({ pieces: {}, glide: false });
    }, 230);

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [fen, lastMove, orderedFiles, orderedRanks, game]);

  return (
    <div className="relative w-full select-none">
      <div
        ref={boardRef}
        role="grid"
        aria-label="Chessboard"
        className="relative grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10"
        style={{ touchAction: 'none' }}
      >
        {orderedRanks.map((rank, rowIdx) =>
          orderedFiles.map((file, colIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileIdx = FILES.indexOf(file);
            const rankIdx = RANKS.indexOf(rank);
            const isLight = (fileIdx + rankIdx) % 2 === 0;
            const piece = boardGrid[rankIdx][fileIdx];

            const isSelected = selectedSquare === sq;
            const isLastMove =
              lastMove?.from === sq || lastMove?.to === sq;
            const isHintHighlight = highlightSquare === sq;
            const isBlinkFrom =
              hintLevel !== 'off' && hintMove?.from === sq;
            const isBlinkTo =
              hintLevel === 'full' && hintMove?.to === sq;
            const isFlashSquare = feedbackFlash?.square === sq;
            const legalInfo = legalMovesForSelected.get(sq);
            const isKingInCheck =
              isCheck && piece?.type === 'k' && piece.color === turn;
            const isBeingDragged =
              dragState?.isDragging && dragState.from === sq;
            const isDropTarget = hoverSquare === sq && Boolean(legalInfo);

            const pieceLabel = piece
              ? `${piece.color === 'w' ? 'White' : 'Black'} ${
                  PIECE_NAMES[piece.type as PieceType]
                }`
              : 'Empty';
            const legalLabel = legalInfo
              ? legalInfo.isCapture
                ? ', legal capture'
                : ', legal move'
              : '';

            const showRankLabel = showCoordinates && colIdx === 0;
            const showFileLabel = showCoordinates && rowIdx === 7;
            const coordColor = isLight ? theme.coordLight : theme.coordDark;

            const isAnimatingPiece = Boolean(animState.pieces[sq]);
            const animOffset = animState.pieces[sq];

            return (
              <button
                key={sq}
                type="button"
                data-square={sq}
                aria-label={`${sq}, ${pieceLabel}${legalLabel}`}
                onPointerDown={(e) => handleSquarePointerDown(e, sq)}
                onPointerMove={handleSquarePointerMove}
                onPointerUp={(e) => handleSquarePointerUp(e, sq)}
                onKeyDown={(e) => handleSquareKeyDown(e, rowIdx, colIdx, sq)}
                className={`relative flex items-center justify-center p-0 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-400 ${
                  isAnimatingPiece ? 'z-25' : ''
                }`}
                style={{
                  backgroundColor: isLight
                    ? theme.lightSquare
                    : theme.darkSquare,
                }}
              >
                {/* Last move & selection highlights */}
                {(isSelected || isLastMove) && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: isSelected
                        ? theme.highlightSelected
                        : theme.highlightLastMove,
                    }}
                  />
                )}

                {/* Custom hint / target highlight */}
                {isHintHighlight && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 animate-pulse ring-4 ring-inset ring-amber-400/90"
                  />
                )}

                {/* Learn mode blinking squares */}
                {(isBlinkFrom || isBlinkTo) && (
                  <span
                    aria-hidden="true"
                    className="animate-square-blink pointer-events-none absolute inset-0 z-15"
                  />
                )}

                {/* Correct / Wrong move flash feedback */}
                {isFlashSquare && feedbackFlash && (
                  <span
                    key={`${sq}-${feedbackFlash.nonce}`}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-25 ${
                      feedbackFlash.kind === 'correct'
                        ? 'animate-flash-green'
                        : 'animate-flash-red'
                    }`}
                  />
                )}

                {/* King in check glow */}
                {isKingInCheck && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.85) 0%, rgba(239,68,68,0) 74%)',
                    }}
                  />
                )}

                {/* Hover target ring during drag */}
                {isDropTarget && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-emerald-400/25 ring-3 ring-inset ring-emerald-400/80"
                  />
                )}

                {/* Coordinates */}
                {showRankLabel && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0.5 left-1 text-[10px] leading-none font-bold sm:text-[11px]"
                    style={{ color: coordColor }}
                  >
                    {rank}
                  </span>
                )}
                {showFileLabel && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1 bottom-0.5 text-[10px] leading-none font-bold sm:text-[11px]"
                    style={{ color: coordColor }}
                  >
                    {file}
                  </span>
                )}

                {/* Piece */}
                {piece && !isBeingDragged && (
                  <div
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                    style={
                      animOffset
                        ? {
                            transform: animState.glide
                              ? 'translate3d(0, 0, 0)'
                              : `translate3d(${animOffset.dxPct}%, ${animOffset.dyPct}%, 0)`,
                            transition: animState.glide
                              ? 'transform 190ms cubic-bezier(0.22, 1, 0.36, 1)'
                              : 'none',
                            willChange: 'transform',
                          }
                        : undefined
                    }
                  >
                    <div className="h-[86%] w-[86%]">
                      <PieceSvg
                        type={piece.type as PieceType}
                        color={piece.color}
                        pieceSet={pieceSet}
                      />
                    </div>
                  </div>
                )}

                {/* Legal move indicator */}
                {legalInfo && !legalInfo.isCapture && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none relative z-20 h-[28%] w-[28%] rounded-full bg-slate-950/30"
                  />
                )}
                {legalInfo && legalInfo.isCapture && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6%] z-20 rounded-full border-[4px] border-slate-950/30"
                  />
                )}
              </button>
            );
          })
        )}

        {/* SVG Arrow Overlay (for "Show me", hints, and best move previews) */}
        {arrows.length > 0 && (
          <svg
            aria-hidden="true"
            viewBox="0 0 800 800"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          >
            <defs>
              {arrows.map((arrow, idx) => {
                const color = arrow.color ?? 'rgba(16, 185, 129, 0.88)';
                return (
                  <marker
                    key={`marker-${idx}`}
                    id={`arrowhead-${idx}`}
                    markerWidth="4"
                    markerHeight="4"
                    refX="2.4"
                    refY="2"
                    orient="auto"
                  >
                    <polygon points="0 0, 4 2, 0 4" fill={color} />
                  </marker>
                );
              })}
            </defs>
            {arrows.map((arrow, idx) => {
              const fromPt = squareCenterCoord(arrow.from);
              const toPt = squareCenterCoord(arrow.to);
              if (!fromPt || !toPt) return null;

              const dx = toPt.x - fromPt.x;
              const dy = toPt.y - fromPt.y;
              const len = Math.hypot(dx, dy);
              if (len === 0) return null;

              // Shorten slightly so arrowhead lands nicely inside target square
              const shortenEnd = 18;
              const ux = dx / len;
              const uy = dy / len;
              const x2 = toPt.x - ux * shortenEnd;
              const y2 = toPt.y - uy * shortenEnd;
              const color = arrow.color ?? 'rgba(16, 185, 129, 0.88)';

              return (
                <line
                  key={`${arrow.from}-${arrow.to}-${idx}`}
                  x1={fromPt.x}
                  y1={fromPt.y}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="15"
                  strokeLinecap="round"
                  markerEnd={`url(#arrowhead-${idx})`}
                  opacity="0.92"
                />
              );
            })}
          </svg>
        )}
      </div>

      {/* Floating piece following pointer while dragging */}
      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50"
          style={{
            left: dragState.currentX,
            top: dragState.currentY,
            width: boardRef.current
              ? boardRef.current.getBoundingClientRect().width / 8
              : 56,
            height: boardRef.current
              ? boardRef.current.getBoundingClientRect().height / 8
              : 56,
            transform: 'translate(-50%, -50%) scale(1.12)',
          }}
        >
          <PieceSvg
            type={dragState.pieceType}
            color={dragState.pieceColor}
            pieceSet={pieceSet}
          />
        </div>
      )}

      {/* Native Promotion Modal */}
      <PromotionDialog
        isOpen={pendingPromotion !== null}
        color={pendingPromotion?.color ?? 'w'}
        pieceSet={pieceSet}
        onSelect={(piece) => {
          if (pendingPromotion) {
            onMove(pendingPromotion.from, pendingPromotion.to, piece);
          }
          setPendingPromotion(null);
        }}
        onCancel={() => setPendingPromotion(null)}
      />
    </div>
  );
};
