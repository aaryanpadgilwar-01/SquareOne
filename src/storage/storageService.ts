import {
  CaseProgressStatus,
  MistakeRecord,
  MoveClassification,
  UserProgress,
  UserSettings,
} from '../types/chess';

export interface StorageService {
  loadSettings(): UserSettings;
  saveSettings(settings: UserSettings): void;
  loadProgress(): UserProgress;
  saveProgress(progress: UserProgress): void;
  exportAllJson(): string;
  importAllJson(json: string): { settings: UserSettings; progress: UserProgress };
  clearAll(): void;
}

const SETTINGS_KEY = 'squareone_settings_v1';
const PROGRESS_KEY = 'squareone_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  skillLevel: 'beginner',
  theme: 'dark',
  boardTheme: 'tournament-green',
  pieceSet: 'staunton',
  soundEnabled: true,
  showCoordinates: true,
  showEvalBar: true,
  freePlayStrength: 6,
  voice: {
    enabled: true,
    voiceURI: '',
    rate: 1.0,
    pitch: 1.0,
  },
  onboardingCompleted: false,
};

export const DEFAULT_PROGRESS: UserProgress = {
  gamesPlayed: 0,
  totalMoves: 0,
  accurateMoves: 0,
  currentStreakDays: 0,
  favorites: ['italian-game', 'london-system', 'caro-kann'],
  openings: {},
  caseStatuses: {},
  mistakes: [],
  accuracyHistory: [],
};

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function updateStreakAndAccuracy(
  prev: UserProgress,
  moveAccurate: boolean
): UserProgress {
  const today = todayIsoDate();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(
    yesterdayDate.getMonth() + 1
  ).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  let streak = prev.currentStreakDays;
  if (prev.lastActiveDate !== today) {
    streak = prev.lastActiveDate === yesterday ? streak + 1 : 1;
  }

  const totalMoves = prev.totalMoves + 1;
  const accurateMoves = prev.accurateMoves + (moveAccurate ? 1 : 0);

  const history = [...prev.accuracyHistory];
  const existingIdx = history.findIndex((h) => h.date === today);
  if (existingIdx >= 0) {
    const point = history[existingIdx];
    const nextMoves = point.moves + 1;
    const prevHits = Math.round((point.accuracy / 100) * point.moves);
    const nextHits = prevHits + (moveAccurate ? 1 : 0);
    history[existingIdx] = {
      date: today,
      moves: nextMoves,
      accuracy: Math.round((nextHits / nextMoves) * 100),
    };
  } else {
    history.push({
      date: today,
      moves: 1,
      accuracy: moveAccurate ? 100 : 0,
    });
  }

  return {
    ...prev,
    totalMoves,
    accurateMoves,
    currentStreakDays: streak,
    lastActiveDate: today,
    accuracyHistory: history.slice(-30),
  };
}

export function recordMistakeInProgress(
  prev: UserProgress,
  mistake: Omit<MistakeRecord, 'id' | 'createdAt'>
): UserProgress {
  // Deduplicate by fen + playedSan
  const filtered = prev.mistakes.filter(
    (m) => !(m.fen === mistake.fen && m.playedSan === mistake.playedSan)
  );
  const entry: MistakeRecord = {
    ...mistake,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  return {
    ...prev,
    mistakes: [entry, ...filtered].slice(0, 60),
  };
}

export function updateCaseAndOpeningProgress(
  prev: UserProgress,
  openingId: string,
  caseId: string,
  totalCasesInOpening: number,
  status: CaseProgressStatus,
  runAccuracyPct?: number
): UserProgress {
  const prevCases = prev.caseStatuses[openingId] ?? {};
  const existingCaseStatus = prevCases[caseId] ?? 'not-started';
  const nextCaseStatus: CaseProgressStatus =
    existingCaseStatus === 'mastered' ? 'mastered' : status;

  const updatedCases: Record<string, CaseProgressStatus> = {
    ...prevCases,
    [caseId]: nextCaseStatus,
  };

  const masteredCount = Object.values(updatedCases).filter(
    (s) => s === 'mastered'
  ).length;
  const learningCount = Object.values(updatedCases).filter(
    (s) => s === 'learning'
  ).length;
  const denom = Math.max(1, totalCasesInOpening);
  const masteryPct = Math.min(
    100,
    Math.round(((masteredCount + learningCount * 0.35) / denom) * 100)
  );

  const prevOp = prev.openings[openingId];
  const attempts = (prevOp?.attempts ?? 0) + (runAccuracyPct !== undefined ? 1 : 0);
  const completedRuns =
    (prevOp?.completedRuns ?? 0) + (status === 'mastered' ? 1 : 0);
  const bestAccuracy = Math.max(
    prevOp?.bestAccuracy ?? 0,
    runAccuracyPct ?? 0
  );

  return {
    ...prev,
    caseStatuses: {
      ...prev.caseStatuses,
      [openingId]: updatedCases,
    },
    openings: {
      ...prev.openings,
      [openingId]: {
        openingId,
        masteryPct: Math.max(prevOp?.masteryPct ?? 0, masteryPct),
        attempts,
        completedRuns,
        bestAccuracy,
        lastPracticedAt: Date.now(),
      },
    },
  };
}

export function isClassificationAccurate(c?: MoveClassification): boolean {
  return c === 'book' || c === 'good';
}

export class LocalStorageService implements StorageService {
  private storage: Storage | null;

  constructor(storage?: Storage) {
    this.storage =
      storage ??
      (typeof window !== 'undefined' ? window.localStorage : null);
  }

  public loadSettings(): UserSettings {
    if (!this.storage) return DEFAULT_SETTINGS;
    try {
      const raw = this.storage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<UserSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        voice: {
          ...DEFAULT_SETTINGS.voice,
          ...(parsed.voice ?? {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  public saveSettings(settings: UserSettings): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }

  public loadProgress(): UserProgress {
    if (!this.storage) return DEFAULT_PROGRESS;
    try {
      const raw = this.storage.getItem(PROGRESS_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        favorites: parsed.favorites ?? DEFAULT_PROGRESS.favorites,
        openings: parsed.openings ?? {},
        caseStatuses: parsed.caseStatuses ?? {},
        mistakes: parsed.mistakes ?? [],
        accuracyHistory: parsed.accuracyHistory ?? [],
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  }

  public saveProgress(progress: UserProgress): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }

  public exportAllJson(): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: this.loadSettings(),
        progress: this.loadProgress(),
      },
      null,
      2
    );
  }

  public importAllJson(json: string): {
    settings: UserSettings;
    progress: UserProgress;
  } {
    const parsed = JSON.parse(json) as {
      settings?: Partial<UserSettings>;
      progress?: Partial<UserProgress>;
    };

    if (!parsed || typeof parsed !== 'object' || !parsed.progress) {
      throw new Error('Invalid SquareOne backup file.');
    }

    const settings: UserSettings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings ?? {}),
      voice: {
        ...DEFAULT_SETTINGS.voice,
        ...(parsed.settings?.voice ?? {}),
      },
    };
    const progress: UserProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed.progress,
      favorites: parsed.progress.favorites ?? DEFAULT_PROGRESS.favorites,
      openings: parsed.progress.openings ?? {},
      caseStatuses: parsed.progress.caseStatuses ?? {},
      mistakes: parsed.progress.mistakes ?? [],
      accuracyHistory: parsed.progress.accuracyHistory ?? [],
    };

    this.saveSettings(settings);
    this.saveProgress(progress);
    return { settings, progress };
  }

  public clearAll(): void {
    if (!this.storage) return;
    this.storage.removeItem(SETTINGS_KEY);
    this.storage.removeItem(PROGRESS_KEY);
  }
}

export const storageService: StorageService = new LocalStorageService();
