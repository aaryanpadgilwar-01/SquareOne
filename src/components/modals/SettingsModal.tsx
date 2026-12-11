import React, { useEffect, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { SkillLevel, UserSettings } from '../../types/chess';
import { pickPreferredVoice, voiceService } from '../../voice/voiceService';
import { BOARD_THEME_LIST } from '../board/boardThemes';

interface SettingsModalProps {
  isOpen: boolean;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onRerunOnboarding: () => void;
  onOpenPieceTutorial: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onRerunOnboarding,
  onOpenPieceTutorial,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    else if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    const refresh = () => setVoices(voiceService.getVoices());
    refresh();
    return voiceService.onVoicesChanged(refresh);
  }, []);

  const updateVoice = (patch: Partial<UserSettings['voice']>) => {
    onUpdateSettings({
      ...settings,
      voice: { ...settings.voice, ...patch },
    });
  };

  const handlePreview = () => {
    const fallbackVoice =
      settings.voice.voiceURI || pickPreferredVoice(voices)?.voiceURI || '';
    voiceService.speak(
      'Now play knight to f3. Think about it this way: it controls the center and gets your piece out early.',
      { ...settings.voice, enabled: true, voiceURI: fallbackVoice }
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-modal-title"
      onClose={onClose}
      className="m-auto max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h1 id="settings-modal-title" className="font-display text-base font-bold">
          Settings
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 space-y-5 text-xs">
        {/* Coaching Skill Level */}
        <div>
          <p className="mb-2 font-semibold text-slate-300">
            Coaching Skill Level
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'beginner', label: 'Beginner' },
                { id: 'intermediate', label: 'Intermediate' },
                { id: 'advanced', label: 'Advanced' },
              ] as Array<{ id: SkillLevel; label: string }>
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, skillLevel: lvl.id })
                }
                className={`rounded-xl border py-2 font-semibold transition ${
                  settings.skillLevel === lvl.id
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Settings */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">Coach Aria Voice</span>
            <input
              type="checkbox"
              aria-label="Enable Coach Aria voice"
              checked={settings.voice.enabled}
              onChange={(e) => updateVoice({ enabled: e.target.checked })}
              className="h-4 w-4 accent-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="settings-voice-select"
              className="mb-1 block text-slate-400"
            >
              System Voice
            </label>
            <select
              id="settings-voice-select"
              value={settings.voice.voiceURI}
              onChange={(e) => updateVoice({ voiceURI: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="">Auto-select natural English voice</option>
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
                htmlFor="settings-rate"
                className="mb-1 flex justify-between text-slate-400"
              >
                <span>Speed</span>
                <span>{settings.voice.rate.toFixed(2)}x</span>
              </label>
              <input
                id="settings-rate"
                type="range"
                min="0.7"
                max="1.4"
                step="0.05"
                value={settings.voice.rate}
                onChange={(e) =>
                  updateVoice({ rate: parseFloat(e.target.value) })
                }
                className="w-full accent-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="settings-pitch"
                className="mb-1 flex justify-between text-slate-400"
              >
                <span>Pitch</span>
                <span>{settings.voice.pitch.toFixed(2)}</span>
              </label>
              <input
                id="settings-pitch"
                type="range"
                min="0.8"
                max="1.3"
                step="0.05"
                value={settings.voice.pitch}
                onChange={(e) =>
                  updateVoice({ pitch: parseFloat(e.target.value) })
                }
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handlePreview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            Preview Voice
          </button>
        </div>

        {/* Board Theme */}
        <div>
          <p className="mb-2 font-semibold text-slate-300">Board Theme</p>
          <div className="grid grid-cols-2 gap-2">
            {BOARD_THEME_LIST.map((bt) => (
              <button
                key={bt.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, boardTheme: bt.id })
                }
                className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                  settings.boardTheme === bt.id
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="flex h-5 w-5 overflow-hidden rounded border border-slate-600">
                  <span
                    className="h-full w-1/2"
                    style={{ backgroundColor: bt.lightSquare }}
                  />
                  <span
                    className="h-full w-1/2"
                    style={{ backgroundColor: bt.darkSquare }}
                  />
                </span>
                <span className="font-medium">{bt.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Piece Set */}
        <div>
          <p className="mb-2 font-semibold text-slate-300">Piece Set</p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'staunton', label: 'Staunton' },
                { id: 'neo', label: 'Neo' },
                { id: 'merida', label: 'Merida' },
              ] as const
            ).map((ps) => (
              <button
                key={ps.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, pieceSet: ps.id })
                }
                className={`rounded-xl border px-3 py-2 font-medium transition ${
                  settings.pieceSet === ps.id
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {ps.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bot Strength */}
        <div>
          <label
            htmlFor="settings-bot-strength"
            className="mb-1 flex justify-between font-semibold text-slate-300"
          >
            <span>Coach Bot Strength (Play vs Bot)</span>
            <span className="text-emerald-400">
              Level {settings.freePlayStrength} / 20
            </span>
          </label>
          <input
            id="settings-bot-strength"
            type="range"
            min="1"
            max="20"
            value={settings.freePlayStrength}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                freePlayStrength: parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-emerald-500"
          />
        </div>

        {/* Toggles */}
        <div className="space-y-2.5 border-t border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <label htmlFor="toggle-coords" className="font-medium text-slate-200">
              Show board coordinates
            </label>
            <input
              id="toggle-coords"
              type="checkbox"
              checked={settings.showCoordinates}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  showCoordinates: e.target.checked,
                })
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="toggle-eval" className="font-medium text-slate-200">
              Show Advantage bar
            </label>
            <input
              id="toggle-eval"
              type="checkbox"
              checked={settings.showEvalBar}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  showEvalBar: e.target.checked,
                })
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="toggle-sounds" className="font-medium text-slate-200">
              Wooden piece sound effects
            </label>
            <input
              id="toggle-sounds"
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  soundEnabled: e.target.checked,
                })
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRerunOnboarding();
            }}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
          >
            Re-run Welcome Wizard
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPieceTutorial();
            }}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-sky-300 hover:bg-slate-700"
          >
            How Pieces Move Tutorial
          </button>
        </div>
      </div>
    </dialog>
  );
};
