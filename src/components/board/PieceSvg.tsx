import React from 'react';
import { PieceSetId, PlayerColor } from '../../types/chess';

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

interface PieceSvgProps {
  type: PieceType;
  color: PlayerColor;
  pieceSet: PieceSetId;
  className?: string;
}

interface Palette {
  fill: string;
  stroke: string;
  detail: string;
  accent: string;
}

function getPalette(color: PlayerColor, pieceSet: PieceSetId): Palette {
  if (pieceSet === 'neo') {
    return color === 'w'
      ? {
          fill: '#f8fafc',
          stroke: '#1e293b',
          detail: '#334155',
          accent: '#e2e8f0',
        }
      : {
          fill: '#1e293b',
          stroke: '#0f172a',
          detail: '#e2e8f0',
          accent: '#334155',
        };
  }
  if (pieceSet === 'merida') {
    return color === 'w'
      ? {
          fill: '#fffbeb',
          stroke: '#292524',
          detail: '#292524',
          accent: '#fde68a',
        }
      : {
          fill: '#292524',
          stroke: '#1c1917',
          detail: '#fef3c7',
          accent: '#44403c',
        };
  }
  // Staunton Classic
  return color === 'w'
    ? {
        fill: '#ffffff',
        stroke: '#18181b',
        detail: '#18181b',
        accent: '#e4e4e7',
      }
    : {
        fill: '#27272a',
        stroke: '#09090b',
        detail: '#f4f4f5',
        accent: '#3f3f46',
      };
}

export const PieceSvg: React.FC<PieceSvgProps> = ({
  type,
  color,
  pieceSet,
  className = 'w-full h-full',
}) => {
  const p = getPalette(color, pieceSet);
  const strokeW = pieceSet === 'neo' ? 1.7 : 1.5;

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      style={{
        filter: 'drop-shadow(0 1.5px 1.5px rgba(0, 0, 0, 0.32))',
      }}
    >
      {type === 'p' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {pieceSet === 'neo' ? (
            <>
              <circle cx="22.5" cy="14" r="5.2" />
              <path d="M16.5 28c1.5-4 3-7 6-7s4.5 3 6 7H16.5z" />
              <rect x="13" y="30" width="19" height="5.5" rx="2" />
            </>
          ) : (
            <>
              <path d="M22.5 9a4.5 4.5 0 0 0-4.5 4.5c0 1.7.9 3.1 2.2 3.9-2.7 1.4-4.7 4.4-4.7 8.1 0 1.8.6 3.5 1.6 4.8-2.8 1-4.6 3.1-4.6 5.7v2h20v-2c0-2.6-1.8-4.7-4.6-5.7 1-1.3 1.6-3 1.6-4.8 0-3.7-2-6.7-4.7-8.1 1.3-.8 2.2-2.2 2.2-3.9A4.5 4.5 0 0 0 22.5 9z" />
              {pieceSet === 'merida' && (
                <path
                  d="M17 31.5h11"
                  stroke={p.detail}
                  strokeWidth="1.2"
                  fill="none"
                />
              )}
            </>
          )}
        </g>
      )}

      {type === 'r' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {pieceSet === 'neo' ? (
            <>
              <path d="M13 10h4v4h3.5v-4h4v4H28v-4h4v8l-2.5 3v9.5h-14V21L13 18v-8z" />
              <rect x="11.5" y="31.5" width="22" height="5" rx="1.5" />
            </>
          ) : (
            <>
              <path d="M11 38.5h23v-3H11v3z" />
              <path d="M13.5 35.5v-3.5h18v3.5h-18z" />
              <path d="M15 32V18.5h15V32H15z" />
              <path d="M15 18.5l-2.5-2.5h20l-2.5 2.5H15z" />
              <path d="M12.5 16V9.5h4.5v2.5h3.5V9.5h4v2.5H28V9.5h4.5V16h-20z" />
              <path
                d="M15.5 22h14"
                stroke={p.detail}
                strokeWidth="1.1"
                fill="none"
                opacity="0.55"
              />
            </>
          )}
        </g>
      )}

      {type === 'n' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 10c10.5 1 16.5 8 16 28.5H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
          <circle cx="15" cy="15.5" r="0.9" fill={p.detail} stroke="none" />
          {pieceSet === 'merida' && (
            <path
              d="M31 16c2 4 3 10 2.5 19"
              stroke={p.detail}
              strokeWidth="1.2"
              fill="none"
              opacity="0.6"
            />
          )}
        </g>
      )}

      {type === 'b' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.4" />
          <path
            d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5"
            stroke={p.detail}
            strokeWidth="1.35"
            fill="none"
          />
        </g>
      )}

      {type === 'q' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6.5" cy="12.5" r="2.2" />
          <circle cx="14" cy="9.5" r="2.2" />
          <circle cx="22.5" cy="8" r="2.2" />
          <circle cx="31" cy="9.5" r="2.2" />
          <circle cx="38.5" cy="12.5" r="2.2" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path
            d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"
            stroke={p.detail}
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )}

      {type === 'k' && (
        <g
          fill={p.fill}
          stroke={p.stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22.5 11.63V6M20 8h5" stroke={p.stroke} strokeWidth="2" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"
            stroke={p.detail}
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
};
