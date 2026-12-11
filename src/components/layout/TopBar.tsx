import React from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Focus,
  GraduationCap,
  Home,
  Menu,
  Moon,
  Settings,
  Sun,
  Swords,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppMode, ThemeMode } from '../../types/chess';

export type ActiveScreen = 'home' | 'workspace' | 'dashboard';

interface TopBarProps {
  screen: ActiveScreen;
  mode: AppMode;
  theme: ThemeMode;
  voiceEnabled: boolean;
  focusMode: boolean;
  onGoHome: () => void;
  onChangeMode: (mode: AppMode) => void;
  onToggleTheme: () => void;
  onToggleVoice: () => void;
  onToggleFocusMode: () => void;
  onOpenSettings: () => void;
  onToggleDashboard: () => void;
  onOpenMobileOpenings: () => void;
}

const MODES: Array<{
  id: AppMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'learn', label: 'Learn', icon: GraduationCap },
  { id: 'practice', label: 'Practice', icon: Target },
  { id: 'think-freely', label: 'Think Freely', icon: Compass },
  { id: 'free-play', label: 'Play vs Bot', icon: Swords },
];

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  mode,
  theme,
  voiceEnabled,
  focusMode,
  onGoHome,
  onChangeMode,
  onToggleTheme,
  onToggleVoice,
  onToggleFocusMode,
  onOpenSettings,
  onToggleDashboard,
  onOpenMobileOpenings,
}) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-3 py-2 text-slate-100 backdrop-blur-md sm:px-5">
      {/* Left: Mobile drawer trigger + Brand / Home */}
      <div className="flex items-center gap-2">
        {screen === 'workspace' && !focusMode && (
          <button
            type="button"
            onClick={onOpenMobileOpenings}
            aria-label="Open opening list"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-200 hover:bg-slate-700 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onGoHome}
          aria-label="SquareOne Home"
          className="flex items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-slate-800/60 focus-visible:outline-2 focus-visible:outline-emerald-400"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/40">
            <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <span className="font-display block text-sm leading-none font-extrabold tracking-tight">
              SquareOne
            </span>
            <span className="hidden text-[10px] font-medium text-slate-400 sm:block">
              Voice Chess Coach
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          aria-label="Home screen"
          aria-pressed={screen === 'home'}
          className={`hidden h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition sm:inline-flex ${
            screen === 'home'
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Home className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Home</span>
        </button>
      </div>

      {/* Center: Mode switcher */}
      <nav
        aria-label="Training mode"
        className="flex flex-wrap items-center rounded-xl border border-slate-800 bg-slate-950/70 p-1"
      >
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = screen === 'workspace' && mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeMode(id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                active
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Focus, Progress, Voice, Theme, Settings */}
      <div className="flex items-center gap-1.5">
        {screen === 'workspace' && (
          <button
            type="button"
            onClick={onToggleFocusMode}
            aria-pressed={focusMode}
            aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            title={focusMode ? 'Show side panels' : 'Focus mode (board + coach only)'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
              focusMode
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-300'
                : 'border-slate-700/80 bg-slate-800/60 text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Focus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">Focus</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDashboard}
          aria-pressed={screen === 'dashboard'}
          aria-label="Progress dashboard"
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
            screen === 'dashboard'
              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700/80 bg-slate-800/60 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Progress</span>
        </button>

        <button
          type="button"
          onClick={onToggleVoice}
          aria-label={voiceEnabled ? 'Mute coach voice' : 'Enable coach voice'}
          aria-pressed={voiceEnabled}
          title={voiceEnabled ? 'Voice On' : 'Voice Muted'}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
            voiceEnabled
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
              : 'border-slate-700/80 bg-slate-800/60 text-slate-400 hover:bg-slate-800'
          }`}
        >
          {voiceEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/60 text-slate-200 transition hover:bg-slate-800"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Settings"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/60 text-slate-200 transition hover:bg-slate-800"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
