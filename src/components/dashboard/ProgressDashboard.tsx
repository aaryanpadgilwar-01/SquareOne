import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Download,
  Flame,
  RotateCcw,
  Target,
  Upload,
} from 'lucide-react';
import { MistakeRecord, OpeningEntry, UserProgress } from '../../types/chess';

interface ProgressDashboardProps {
  progress: UserProgress;
  allOpenings: OpeningEntry[];
  onPracticeOpening: (opening: OpeningEntry) => void;
  onReviewMistake: (mistake: MistakeRecord) => void;
  onExportJson: () => string;
  onImportJson: (json: string) => void;
  onClose: () => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  progress,
  allOpenings,
  onPracticeOpening,
  onReviewMistake,
  onExportJson,
  onImportJson,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const accuracyPct =
    progress.totalMoves > 0
      ? Math.round((progress.accurateMoves / progress.totalMoves) * 100)
      : 0;

  const masteredList = useMemo(() => {
    return Object.values(progress.openings)
      .filter((o) => o.masteryPct >= 80)
      .map((o) => ({
        ...o,
        opening: allOpenings.find((a) => a.id === o.openingId),
      }))
      .filter((x) => Boolean(x.opening));
  }, [progress.openings, allOpenings]);

  const mistakesByOpening = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const m of progress.mistakes) {
      const existing = counts.get(m.openingId);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(m.openingId, { name: m.openingName, count: 1 });
      }
    }
    return Array.from(counts.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [progress.mistakes]);

  const recommendedNext = useMemo(() => {
    const curated = allOpenings.filter((o) => o.isCurated);
    return (
      curated.find((o) => (progress.openings[o.id]?.masteryPct ?? 0) < 80) ??
      curated[0] ??
      allOpenings[0]
    );
  }, [allOpenings, progress.openings]);

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `squareone-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportJson(text);
      setImportFeedback('Progress imported successfully.');
    } catch {
      setImportFeedback('Could not import file — invalid JSON format.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-100">
              Your Progress
            </h1>
            <p className="text-xs text-slate-400">
              Track mastery, accuracy trends, and review any slips.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Back to board
            </button>
          </div>
        </div>

        {importFeedback && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            {importFeedback}
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Award className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Openings mastered</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-100">
              {masteredList.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Target className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Accuracy</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-100">
              {accuracyPct}%
            </p>
            <p className="text-[11px] text-slate-500">
              {progress.accurateMoves}/{progress.totalMoves} moves
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>Current streak</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-100">
              {progress.currentStreakDays}d
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <RotateCcw className="h-4 w-4 text-violet-400" aria-hidden="true" />
              <span>Sessions played</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-100">
              {progress.gamesPlayed}
            </p>
          </div>
        </div>

        {/* Accuracy Chart + Recommended Next */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 lg:col-span-2">
            <h2 className="font-display text-sm font-bold text-slate-200">
              Accuracy Over Time
            </h2>
            {progress.accuracyHistory.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                Play moves in Learn, Practice, or Bot mode to see your daily accuracy chart.
              </div>
            ) : (
              <div className="mt-4 flex h-44 items-end gap-2 border-b border-slate-800 pb-2">
                {progress.accuracyHistory.slice(-14).map((pt) => (
                  <div
                    key={pt.date}
                    className="flex flex-1 flex-col items-center gap-1"
                    title={`${pt.date}: ${pt.accuracy}% (${pt.moves} moves)`}
                  >
                    <span className="text-[10px] font-semibold text-emerald-300">
                      {pt.accuracy}%
                    </span>
                    <div className="flex h-28 w-full items-end rounded-t-md bg-slate-800/50">
                      <div
                        className="w-full rounded-t-md bg-emerald-500 transition-all"
                        style={{ height: `${Math.max(6, pt.accuracy)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {pt.date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <div>
              <span className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                Recommended Next
              </span>
              <h2 className="font-display mt-2 text-lg font-bold text-slate-100">
                {recommendedNext.name}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {recommendedNext.plainSubtitle ?? recommendedNext.summary}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-300">
                <span className="rounded bg-slate-900/70 px-2 py-0.5 font-mono">
                  {recommendedNext.eco}
                </span>
                <span>{recommendedNext.difficulty}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onPracticeOpening(recommendedNext)}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Study {recommendedNext.name}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </section>
        </div>

        {/* Common Mistakes & Review Mistakes */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
            <h2 className="font-display text-sm font-bold text-slate-200">
              Most Common Mistakes by Opening
            </h2>
            {mistakesByOpening.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                No mistakes recorded yet — great start!
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {mistakesByOpening.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-200">
                      {item.name}
                    </span>
                    <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-300">
                      {item.count} {item.count === 1 ? 'slip' : 'slips'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-200">
                Review Mistakes
              </h2>
              <span className="text-[11px] text-slate-400">
                {progress.mistakes.length} saved
              </span>
            </div>
            {progress.mistakes.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                When you make a mistake in Practice or Bot mode, it appears here so you can replay the position and nail the right move.
              </p>
            ) : (
              <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                {progress.mistakes.slice(0, 10).map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle
                          className="h-3.5 w-3.5 shrink-0 text-amber-400"
                          aria-hidden="true"
                        />
                        <span className="truncate font-semibold text-slate-100">
                          {m.openingName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Played <span className="font-mono text-rose-300">{m.playedSan}</span> · Better:{' '}
                        <span className="font-mono text-emerald-300">{m.bestSan}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReviewMistake(m)}
                      className="shrink-0 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-slate-700"
                    >
                      Review
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
