import React, { useState } from 'react';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameStyleInfo } from '../../coach/gameStyle';
import { AppMode, HintLevel } from '../../types/chess';
import { CoachAvatar, CoachMood } from './CoachAvatar';
import { InteractiveText } from './InteractiveText';

interface CoachCaptionCardProps {
  mode: AppMode;
  caption: string;
  explainMore?: string;
  opponentPlan?: string;
  suggestedMove?: { san: string; from: string; to: string };
  mood: CoachMood;
  isSpeaking: boolean;
  activeWordIndex: number | null;
  voiceEnabled: boolean;
  gameStyle: GameStyleInfo;
  hintLevel: HintLevel;
  canPredictOpponent: boolean;
  isPredictingOpponent: boolean;
  onToggleVoice: () => void;
  onReplayVoice: () => void;
  onShowMoveArrow?: (from: string, to: string) => void;
  onAskIdea?: () => void;
  onTogglePredictOpponent?: () => void;
  onRequestPracticeHint?: () => void;
  practiceHintLabel?: string;
}

export const CoachCaptionCard: React.FC<CoachCaptionCardProps> = ({
  mode,
  caption,
  explainMore,
  opponentPlan,
  suggestedMove,
  mood,
  isSpeaking,
  activeWordIndex,
  voiceEnabled,
  gameStyle,
  canPredictOpponent,
  isPredictingOpponent,
  onToggleVoice,
  onReplayVoice,
  onShowMoveArrow,
  onAskIdea,
  onTogglePredictOpponent,
  onRequestPracticeHint,
  practiceHintLabel,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-3.5 shadow-lg">
      {/* Top row: Coach Aria identity + voice controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="relative">
            <CoachAvatar mood={mood} size="md" />
            {isSpeaking && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -bottom-0.5 h-3 w-3 animate-ping rounded-full bg-emerald-400"
              />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xs font-bold tracking-tight text-slate-100">
                Coach Aria
              </span>
              <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                {isSpeaking ? 'Speaking' : 'Listening'}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {gameStyle.styleName} · {gameStyle.tag}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onReplayVoice}
            aria-label="Replay coach line"
            title="Replay last spoken line"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/80 text-slate-300 transition hover:bg-slate-700 hover:text-emerald-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
            title={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition ${
              voiceEnabled
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                : 'border-slate-700/80 bg-slate-800/80 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Spoken Caption with Karaoke Highlight & Interactive Terms */}
      <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-950/65 p-3">
        <InteractiveText text={caption} activeWordIndex={activeWordIndex} />

        {opponentPlan && (
          <p className="mt-2 rounded-lg bg-slate-900/90 px-2.5 py-1.5 text-xs text-sky-200/90">
            <span className="font-semibold text-sky-400">Next likely reply: </span>
            {opponentPlan}
          </p>
        )}

        {expanded && explainMore && (
          <div className="mt-2 border-t border-slate-800 pt-2 text-xs leading-relaxed text-slate-300">
            <InteractiveText text={explainMore} />
          </div>
        )}
      </div>

      {/* Action Buttons Row */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {explainMore && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <Sparkles className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            <span>{expanded ? 'Show less' : 'Explain more'}</span>
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        )}

        {suggestedMove && onShowMoveArrow && (
          <button
            type="button"
            onClick={() =>
              onShowMoveArrow(suggestedMove.from, suggestedMove.to)
            }
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>Show me {suggestedMove.san}</span>
          </button>
        )}

        {mode === 'practice' && onRequestPracticeHint && (
          <button
            type="button"
            onClick={onRequestPracticeHint}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/25"
          >
            <Lightbulb className="h-3 w-3" aria-hidden="true" />
            <span>{practiceHintLabel ?? 'Hint'}</span>
          </button>
        )}

        {onAskIdea && (
          <button
            type="button"
            onClick={onAskIdea}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-300 transition hover:bg-indigo-500/25"
          >
            <Lightbulb className="h-3 w-3" aria-hidden="true" />
            <span>What is the idea here?</span>
          </button>
        )}

        {canPredictOpponent && onTogglePredictOpponent && (
          <button
            type="button"
            onClick={onTogglePredictOpponent}
            aria-pressed={isPredictingOpponent}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              isPredictingOpponent
                ? 'border-violet-400 bg-violet-500/25 text-violet-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Brain className="h-3 w-3 text-violet-400" aria-hidden="true" />
            <span>
              {isPredictingOpponent
                ? 'Playing your prediction...'
                : "Think from opponent's side"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
