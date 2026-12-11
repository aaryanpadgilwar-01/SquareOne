import React from 'react';
import {
  Activity,
  Eye,
  GitBranch,
  ListOrdered,
  Sparkles,
} from 'lucide-react';
import { EngineStatus } from '../../engine/engineService';
import {
  CaseProgressStatus,
  EngineEvaluation,
  MoveRecord,
  OpeningCase,
  PositionStats,
} from '../../types/chess';
import { CasesPanel } from './CasesPanel';
import { MovesTab } from './MovesTab';

export type RightTabId = 'cases' | 'best-moves' | 'moves' | 'stats';

interface RightPanelProps {
  activeTab: RightTabId;
  onChangeTab: (tab: RightTabId) => void;
  moves: MoveRecord[];
  activePly: number;
  onSelectPly: (ply: number) => void;
  onShowMoveArrow?: (from: string, to: string) => void;
  evaluation: EngineEvaluation | null;
  engineStatus: EngineStatus;
  positionStats: PositionStats | null;
  openingName: string;
  cases: OpeningCase[];
  activeCaseId: string | null;
  caseStatuses: Record<string, CaseProgressStatus>;
  isLoadingCases: boolean;
  onSelectCase: (c: OpeningCase) => void;
  onPracticeCase: (c: OpeningCase) => void;
  onStartMixedPractice: () => void;
}

const TABS: Array<{
  id: RightTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'cases', label: 'Cases', icon: GitBranch },
  { id: 'best-moves', label: 'Best Moves', icon: Sparkles },
  { id: 'moves', label: 'Moves', icon: ListOrdered },
  { id: 'stats', label: 'Stats', icon: Activity },
];

export const RightPanel: React.FC<RightPanelProps> = ({
  activeTab,
  onChangeTab,
  moves,
  activePly,
  onSelectPly,
  onShowMoveArrow,
  evaluation,
  engineStatus,
  positionStats,
  openingName,
  cases,
  activeCaseId,
  caseStatuses,
  isLoadingCases,
  onSelectCase,
  onPracticeCase,
  onStartMixedPractice,
}) => {
  const engineStatusLabel =
    engineStatus === 'loading'
      ? 'Loading chess engine...'
      : engineStatus === 'analyzing'
        ? evaluation && evaluation.depth > 0
          ? `Thinking · Depth ${evaluation.depth}`
          : 'Thinking...'
        : engineStatus === 'error'
          ? 'Engine unavailable'
          : evaluation && evaluation.depth > 0
            ? `Depth ${evaluation.depth}`
            : 'Ready';

  return (
    <aside
      aria-label="Cases and analysis panel"
      className="flex h-full min-h-0 flex-col bg-slate-900/95 text-slate-100"
    >
      {/* Tab Headers */}
      <div
        role="tablist"
        aria-label="Cases and analysis tabs"
        className="grid grid-cols-4 border-b border-slate-800 bg-slate-950/50 p-1"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(id)}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-slate-800 text-emerald-400 shadow-xs'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeTab === 'cases' && (
          <CasesPanel
            openingName={openingName}
            cases={cases}
            activeCaseId={activeCaseId}
            caseStatuses={caseStatuses}
            isLoadingCases={isLoadingCases}
            onSelectCase={onSelectCase}
            onPracticeCase={onPracticeCase}
            onStartMixedPractice={onStartMixedPractice}
          />
        )}

        {activeTab === 'best-moves' && (
          <div className="p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <h3
                className="text-xs font-semibold text-slate-300"
                title="Technical term: Engine lines"
              >
                Top 3 Best Moves
              </h3>
              <span className="text-[11px] text-slate-400">
                {engineStatusLabel}
              </span>
            </div>
            {evaluation && evaluation.lines.length > 0 ? (
              <div className="space-y-2">
                {evaluation.lines.map((line, index) => {
                  const firstUci = line.pvUci[0];
                  const canPreview = Boolean(
                    firstUci && firstUci.length >= 4 && onShowMoveArrow
                  );
                  return (
                    <button
                      key={line.multipv}
                      type="button"
                      onClick={() => {
                        if (canPreview && firstUci) {
                          onShowMoveArrow!(
                            firstUci.slice(0, 2),
                            firstUci.slice(2, 4)
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-left transition hover:border-emerald-500/50 hover:bg-slate-800/60"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-300">
                            {index + 1}
                          </span>
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            {line.pvSan[0] ?? line.pvUci[0]}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {canPreview && (
                            <Eye
                              className="h-3 w-3 text-slate-500"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            title="Advantage score (Evaluation in pawns; + favors White, - favors Black)"
                            className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200"
                          >
                            {line.scoreMate !== undefined
                              ? `${line.scoreMate > 0 ? '+' : '-'}M${Math.abs(line.scoreMate)}`
                              : line.scoreCp !== undefined
                                ? `${line.scoreCp >= 0 ? '+' : ''}${(
                                    line.scoreCp / 100
                                  ).toFixed(2)}`
                                : '0.00'}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                        {line.pvSan.slice(0, 7).join(' ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                {engineStatus === 'loading'
                  ? 'Loading Stockfish chess engine...'
                  : engineStatus === 'error'
                    ? 'Engine failed to initialize.'
                    : 'Calculating top moves...'}
              </div>
            )}
          </div>
        )}

        {activeTab === 'moves' && (
          <MovesTab
            moves={moves}
            activePly={activePly}
            onSelectPly={onSelectPly}
          />
        )}

        {activeTab === 'stats' && (
          <div className="p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-300">
                Win / Draw / Loss Rates
              </h3>
              <span className="text-[10px] text-slate-400">
                {positionStats?.source === 'lichess'
                  ? `${positionStats.totalGames.toLocaleString()} Lichess games`
                  : 'Engine estimate'}
              </span>
            </div>

            {positionStats ? (
              <div className="mt-3 space-y-3">
                <div className="flex h-6 w-full overflow-hidden rounded-lg border border-slate-700 text-[10px] font-bold">
                  <div
                    className="flex items-center justify-center bg-slate-100 text-slate-900"
                    style={{
                      width: `${(positionStats.white / Math.max(1, positionStats.totalGames)) * 100}%`,
                    }}
                  >
                    {Math.round(
                      (positionStats.white /
                        Math.max(1, positionStats.totalGames)) *
                        100
                    )}
                    %
                  </div>
                  <div
                    className="flex items-center justify-center bg-slate-500 text-white"
                    style={{
                      width: `${(positionStats.draws / Math.max(1, positionStats.totalGames)) * 100}%`,
                    }}
                  >
                    {Math.round(
                      (positionStats.draws /
                        Math.max(1, positionStats.totalGames)) *
                        100
                    )}
                    %
                  </div>
                  <div
                    className="flex items-center justify-center bg-slate-900 text-slate-100"
                    style={{
                      width: `${(positionStats.black / Math.max(1, positionStats.totalGames)) * 100}%`,
                    }}
                  >
                    {Math.round(
                      (positionStats.black /
                        Math.max(1, positionStats.totalGames)) *
                        100
                    )}
                    %
                  </div>
                </div>

                <div className="grid grid-cols-3 text-center text-xs">
                  <div>
                    <span className="block font-semibold text-slate-200">
                      White wins
                    </span>
                    <span className="text-slate-400">
                      {positionStats.source === 'lichess'
                        ? positionStats.white.toLocaleString()
                        : `${positionStats.white}%`}
                    </span>
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-200">
                      Draw
                    </span>
                    <span className="text-slate-400">
                      {positionStats.source === 'lichess'
                        ? positionStats.draws.toLocaleString()
                        : `${positionStats.draws}%`}
                    </span>
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-200">
                      Black wins
                    </span>
                    <span className="text-slate-400">
                      {positionStats.source === 'lichess'
                        ? positionStats.black.toLocaleString()
                        : `${positionStats.black}%`}
                    </span>
                  </div>
                </div>

                {positionStats.topMoves.length > 0 && (
                  <div className="mt-3 border-t border-slate-800 pt-2.5">
                    <p className="mb-1.5 text-[11px] font-semibold text-slate-400">
                      Most Popular Replies
                    </p>
                    <ul className="space-y-1">
                      {positionStats.topMoves.slice(0, 5).map((m) => {
                        const sum = m.white + m.draws + m.black;
                        const share = Math.round(
                          (sum / Math.max(1, positionStats.totalGames)) * 100
                        );
                        return (
                          <li
                            key={m.uci}
                            className="flex items-center justify-between rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-xs"
                          >
                            <span className="font-mono font-bold text-slate-200">
                              {m.san}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {share}% ({sum.toLocaleString()})
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                Loading opening explorer &amp; engine statistics...
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
