import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, HelpCircle, Volume2 } from 'lucide-react';
import { OpeningEntry, SkillLevel, UserSettings } from '../../types/chess';
import { pickPreferredVoice, voiceService } from '../../voice/voiceService';
import { CoachAvatar } from '../coach/CoachAvatar';

interface OnboardingModalProps {
  isOpen: boolean;
  settings: UserSettings;
  starterPicks: OpeningEntry[];
  onComplete: (updatedSettings: UserSettings, chosenOpening: OpeningEntry) => void;
  onOpenPieceTutorial: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  settings,
  starterPicks,
  onComplete,
  onOpenPieceTutorial,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(1);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(settings.skillLevel);
  const [voiceEnabled, setVoiceEnabled] = useState(settings.voice.enabled);
  const [voiceURI, setVoiceURI] = useState(settings.voice.voiceURI);
  const [rate, setRate] = useState(settings.voice.rate);
  const [pitch, setPitch] = useState(settings.voice.pitch);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedOpeningId, setSelectedOpeningId] = useState(
    starterPicks[0]?.id ?? 'italian-game'
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    else if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    const refresh = () => {
      const list = voiceService.getVoices();
      setVoices(list);
      if (!voiceURI && list.length > 0) {
        const best = pickPreferredVoice(list);
        if (best) setVoiceURI(best.voiceURI);
      }
    };
    refresh();
    return voiceService.onVoicesChanged(refresh);
  }, [voiceURI]);

  const handleTestVoice = () => {
    voiceService.speak(
      'Hi! I am Coach Aria. Together we will learn chess openings move by move, in simple steps.',
      {
        enabled: true,
        voiceURI,
        rate,
        pitch,
      }
    );
  };

  const handleFinish = () => {
    const chosen =
      starterPicks.find((o) => o.id === selectedOpeningId) ?? starterPicks[0];
    onComplete(
      {
        ...settings,
        skillLevel,
        voice: {
          enabled: voiceEnabled,
          voiceURI,
          rate,
          pitch,
        },
        onboardingCompleted: true,
      },
      chosen
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="onboarding-title"
      className="m-auto w-full max-w-lg rounded-3xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-xs"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <CoachAvatar mood="happy" size="lg" />
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
            Welcome to SquareOne · Step {step} of 3
          </span>
          <h1 id="onboarding-title" className="font-display text-lg font-extrabold">
            {step === 1
              ? 'How much chess do you know?'
              : step === 2
                ? 'Set up Coach Aria’s voice'
                : 'Pick your first opening'}
          </h1>
        </div>
      </div>

      {/* Step 1: Skill Level */}
      {step === 1 && (
        <div className="mt-4 space-y-2.5">
          {(
            [
              {
                id: 'beginner',
                title: 'Complete Beginner',
                desc: 'Plain words, simple explanations of every piece move, and gentle reminders.',
              },
              {
                id: 'intermediate',
                title: 'Intermediate',
                desc: 'Clear opening plans, pawn structure ideas, and common tactical traps.',
              },
              {
                id: 'advanced',
                title: 'Advanced',
                desc: 'Concrete variations, strategic nuances, and theoretical sidelines.',
              },
            ] as const
          ).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setSkillLevel(lvl.id)}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                skillLevel === lvl.id
                  ? 'border-emerald-500 bg-emerald-500/15'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-100">
                  {lvl.title}
                </span>
                {skillLevel === lvl.id && (
                  <Check className="h-4 w-4 text-emerald-400" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">{lvl.desc}</p>
            </button>
          ))}

          <button
            type="button"
            onClick={onOpenPieceTutorial}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            New to chess? Learn how the pieces move first
          </button>
        </div>
      )}

      {/* Step 2: Voice */}
      {step === 2 && (
        <div className="mt-4 space-y-4 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div>
              <span className="font-bold text-slate-100">Spoken Coach Voice</span>
              <p className="text-[11px] text-slate-400">
                Coach Aria guides you out loud before and after moves.
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Enable spoken coach voice"
              checked={voiceEnabled}
              onChange={(e) => setVoiceEnabled(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="onboard-voice-select"
              className="mb-1.5 block font-semibold text-slate-300"
            >
              Choose Voice
            </label>
            <select
              id="onboard-voice-select"
              value={voiceURI}
              onChange={(e) => setVoiceURI(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            >
              {voices.length === 0 && (
                <option value="">Default system voice</option>
              )}
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="onboard-rate"
                className="mb-1 flex justify-between font-semibold text-slate-300"
              >
                <span>Speed</span>
                <span>{rate.toFixed(2)}x</span>
              </label>
              <input
                id="onboard-rate"
                type="range"
                min="0.7"
                max="1.4"
                step="0.05"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="onboard-pitch"
                className="mb-1 flex justify-between font-semibold text-slate-300"
              >
                <span>Pitch</span>
                <span>{pitch.toFixed(2)}</span>
              </label>
              <input
                id="onboard-pitch"
                type="range"
                min="0.8"
                max="1.3"
                step="0.05"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleTestVoice}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 font-bold text-emerald-300 hover:bg-emerald-500/25"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Preview Coach Aria
          </button>
        </div>
      )}

      {/* Step 3: First Opening */}
      {step === 3 && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {starterPicks.slice(0, 4).map((op) => (
            <button
              key={op.id}
              type="button"
              onClick={() => setSelectedOpeningId(op.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                selectedOpeningId === op.id
                  ? 'border-emerald-500 bg-emerald-500/15'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-slate-100">
                  {op.name}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  {op.eco}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {op.plainSubtitle ?? op.summary}
              </p>
              <span className="mt-2 inline-block text-[10px] font-semibold text-emerald-400">
                Play as {op.recommendedSide === 'w' ? 'White' : 'Black'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Footer Navigation */}
      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
        ) : (
          <div />
        )}

        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            Start Training
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </dialog>
  );
};
