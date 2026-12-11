import React from 'react';

export type CoachMood =
  | 'neutral'
  | 'happy'
  | 'thinking'
  | 'warning'
  | 'celebrate';

interface CoachAvatarProps {
  mood?: CoachMood;
  size?: 'sm' | 'md' | 'lg';
}

const MOOD_RING: Record<CoachMood, string> = {
  neutral: 'ring-emerald-500/50 bg-emerald-950/60',
  happy: 'ring-emerald-400 bg-emerald-900/60',
  thinking: 'ring-sky-400/70 bg-sky-950/60',
  warning: 'ring-amber-400/80 bg-amber-950/60',
  celebrate: 'ring-violet-400 bg-violet-950/60',
};

export const CoachAvatar: React.FC<CoachAvatarProps> = ({
  mood = 'neutral',
  size = 'md',
}) => {
  const dim =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ${dim} ${MOOD_RING[mood]}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {/* Background gradient */}
        <defs>
          <linearGradient id="ariaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill="url(#ariaBg)" />

        {/* Hair back */}
        <path
          d="M14 34c0-13 8-22 18-22s18 9 18 22v14H14V34z"
          fill="#312e81"
        />

        {/* Shoulders / jacket */}
        <path
          d="M12 64c2-11 10-16 20-16s18 5 20 16H12z"
          fill="#10b981"
          opacity="0.9"
        />
        <path d="M26 48l6 7 6-7" fill="#f8fafc" />

        {/* Face */}
        <circle cx="32" cy="31" r="13.5" fill="#fde68a" />

        {/* Hair bangs */}
        <path
          d="M18 28c2-9 10-14 17-14 6 0 11 4 11 11-4-3-8-4-14-3-5 1-10 3-14 6z"
          fill="#4338ca"
        />

        {/* Glasses */}
        <g stroke="#1e293b" strokeWidth="1.6" fill="rgba(255,255,255,0.2)">
          <rect x="21" y="27" width="8.5" height="6.5" rx="2.5" />
          <rect x="34.5" y="27" width="8.5" height="6.5" rx="2.5" />
          <line x1="29.5" y1="30" x2="34.5" y2="30" />
        </g>

        {/* Eyes */}
        <circle cx="25.2" cy="30.2" r="1.4" fill="#0f172a" />
        <circle cx="38.8" cy="30.2" r="1.4" fill="#0f172a" />

        {/* Mood mouth */}
        {mood === 'warning' ? (
          <path
            d="M27.5 39.5c2.5-1.5 6.5-1.5 9 0"
            fill="none"
            stroke="#7c2d12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : mood === 'thinking' ? (
          <line
            x1="28.5"
            y1="38.5"
            x2="35.5"
            y2="38.5"
            stroke="#7c2d12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : mood === 'celebrate' || mood === 'happy' ? (
          <path
            d="M26.5 37c2.2 3.2 8.8 3.2 11 0"
            fill="none"
            stroke="#7c2d12"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M27.5 37.5c2 2 7 2 9 0"
            fill="none"
            stroke="#7c2d12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}

        {/* Small knight pin */}
        <circle cx="44" cy="54" r="3.5" fill="#0f172a" />
        <circle cx="44" cy="54" r="1.6" fill="#34d399" />
      </svg>
    </div>
  );
};
