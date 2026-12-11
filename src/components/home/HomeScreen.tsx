import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  HelpCircle,
  Play,
  Swords,
  Target,
} from 'lucide-react';
import { AppMode, OpeningEntry, UserProgress } from '../../types/chess';

interface HomeScreenProps {
  progress: UserProgress;
  lastOpening: OpeningEntry | null;
  recommendedOpening: OpeningEntry;
  onStartMode: (mode: AppMode, opening?: OpeningEntry) => void;
  onContinueLast: () => void;
  onOpenPieceTutorial: () => void;
  onOpenDashboard: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  lastOpening,
  recommendedOpening,
  onStartMode,
  onContinueLast,
  onOpenPieceTutorial,
  onOpenDashboard,
}) => {
  const masteredOpenings = Object.values(progress.openings).filter(
    (o) => o.masteryPct >= 80
  ).length;
  const accuracy =
    progress.totalMoves > 0
      ? Math.round((progress.accurateMoves / progress.totalMoves) * 100)
      : 0;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Hero */}
        <section className="rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 p-6 shadow-xl sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                Voice-First Chess Opening Trainer
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-slate-50 sm:text-3xl">
                Learn chess openings move by move, with a coach by your side.
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Coach Aria speaks every idea aloud, walks through every opponent reply case by case, and lets you test your own plans on the board.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartMode('learn', recommendedOpening)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-emerald-400 active:scale-98"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Start learning {recommendedOpening.name}
                </button>
                <button
                  type="button"
                  onClick={onOpenPieceTutorial}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
                >
                  <HelpCircle className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  New to chess? How pieces move
                </button>
              </div>
            </div>

            {/* Mini Progress Snapshot */}
            <button
              type="button"
              onClick={onOpenDashboard}
              className="grid grid-cols-3 gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-left transition hover:border-emerald-500/40 md:w-72 md:grid-cols-1"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-base font-bold text-slate-100">
                    {masteredOpenings}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Openings mastered
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-base font-bold text-slate-100">
                    {progress.currentStreakDays} day
                    {progress.currentStreakDays === 1 ? '' : 's'}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Study streak
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-base font-bold text-slate-100">
                    {accuracy}%
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Move accuracy
                  </span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* Continue Where You Left Off */}
        {lastOpening && progress.lastSession && (
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-5 py-4">
            <div className="min-w-0">
              <span className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                Continue where you left off
              </span>
              <h2 className="font-display mt-0.5 truncate text-base font-bold text-slate-100">
                {lastOpening.name}{' '}
                <span className="font-normal text-slate-300">
                  ({progress.lastSession.side === 'w' ? 'White' : 'Black'} ·{' '}
                  {progress.lastSession.mode === 'think-freely'
                    ? 'Think Freely'
                    : progress.lastSession.mode === 'free-play'
                      ? 'Play vs Bot'
                      : progress.lastSession.mode === 'practice'
                        ? 'Practice'
                        : 'Learn'}
                  )
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onContinueLast}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Resume session
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* 3 Big Choices */}
        <section aria-label="Choose training mode">
          <h2 className="font-display mb-3 text-sm font-bold tracking-wide text-slate-400 uppercase">
            Choose how you want to train
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* 1. Learn an Opening */}
            <button
              type="button"
              onClick={() => onStartMode('learn', lastOpening ?? recommendedOpening)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left shadow-md transition hover:-translate-y-0.5 hover:border-emerald-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-100">
                  Learn an Opening
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Step-by-step spoken guidance, blinking square cues, and every opponent reply taught as simple numbered cases.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-emerald-400 group-hover:gap-2 transition-all">
                Start learning
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            {/* 2. Practice */}
            <button
              type="button"
              onClick={() => onStartMode('practice', lastOpening ?? recommendedOpening)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left shadow-md transition hover:-translate-y-0.5 hover:border-amber-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-100">
                  Practice
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Test your memory without hints! Drill single cases or try Mixed Practice to handle surprise opponent moves.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-amber-400 group-hover:gap-2 transition-all">
                Practice now
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            {/* 3. Think Freely */}
            <button
              type="button"
              onClick={() => onStartMode('think-freely')}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left shadow-md transition hover:-translate-y-0.5 hover:border-sky-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-100">
                  Think Freely
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Move pieces for both sides freely, watch the live advantage bar and best moves, and ask Coach Aria for ideas anytime.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-sky-400 group-hover:gap-2 transition-all">
                Open sandbox
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </section>

        {/* Secondary Card: Play vs Bot */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Swords className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-100">
                Play a Full Game vs Coach Bot
              </h3>
              <p className="text-xs text-slate-400">
                Play from any opening against Stockfish (Beginner to Master strength) with live mistake coaching &amp; take-backs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartMode('free-play')}
            className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-bold text-violet-300 transition hover:bg-violet-500/25"
          >
            Play vs Bot
          </button>
        </section>
      </div>
    </div>
  );
};
