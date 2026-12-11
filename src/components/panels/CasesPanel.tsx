import React from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
} from 'lucide-react';
import { CaseProgressStatus, OpeningCase } from '../../types/chess';

interface CasesPanelProps {
  openingName: string;
  cases: OpeningCase[];
  activeCaseId: string | null;
  caseStatuses: Record<string, CaseProgressStatus>;
  isLoadingCases: boolean;
  onSelectCase: (caseItem: OpeningCase) => void;
  onPracticeCase: (caseItem: OpeningCase) => void;
  onStartMixedPractice: () => void;
}

const STATUS_BADGE: Record<
  CaseProgressStatus,
  { label: string; style: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'not-started': {
    label: 'Not started',
    style: 'text-slate-400 bg-slate-800/70 border-slate-700',
    icon: Circle,
  },
  learning: {
    label: 'Learning',
    style: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
    icon: Sparkles,
  },
  mastered: {
    label: 'Mastered',
    style: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    icon: CheckCircle2,
  },
};

export const CasesPanel: React.FC<CasesPanelProps> = ({
  openingName,
  cases,
  activeCaseId,
  caseStatuses,
  isLoadingCases,
  onSelectCase,
  onPracticeCase,
  onStartMixedPractice,
}) => {
  const masteredCount = cases.filter(
    (c) => caseStatuses[c.id] === 'mastered'
  ).length;

  return (
    <div className="flex flex-col gap-2.5 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-xs font-bold text-slate-200">
            Opponent Reply Cases
          </h3>
          <p className="text-[11px] text-slate-400">
            {openingName} · {masteredCount}/{cases.length} mastered
          </p>
        </div>

        {cases.length > 1 && (
          <button
            type="button"
            onClick={onStartMixedPractice}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 shadow-xs transition hover:bg-emerald-400 active:scale-98"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            Mixed practice
          </button>
        )}
      </div>

      {isLoadingCases ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-800/40"
            />
          ))}
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
          Select an opening to see its reply cases.
        </div>
      ) : (
        <ul className="space-y-2">
          {cases.map((c) => {
            const isActive = c.id === activeCaseId;
            const status = caseStatuses[c.id] ?? 'not-started';
            const badge = STATUS_BADGE[status];
            const StatusIcon = badge.icon;

            return (
              <li
                key={c.id}
                className={`rounded-xl border p-2.5 transition ${
                  isActive
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                        Case {c.caseNumber}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          c.isRare
                            ? 'bg-violet-500/20 text-violet-300'
                            : 'bg-slate-800/80 text-slate-300'
                        }`}
                      >
                        {c.popularityLabel}
                        {c.popularityPct ? ` · ${c.popularityPct}%` : ''}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${badge.style}`}
                      >
                        <StatusIcon className="h-2.5 w-2.5" aria-hidden="true" />
                        {badge.label}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-semibold text-slate-100">
                      {c.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {c.movesSan.slice(0, 8).join(' ')}
                      {c.movesSan.length > 8 ? ' ...' : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectCase(c)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Repeat case
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        Learn this case
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPracticeCase(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
                  >
                    <Target className="h-3 w-3" aria-hidden="true" />
                    Practice this case
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
