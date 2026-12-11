export type PlayerColor = 'w' | 'b';

export type AppMode = 'learn' | 'practice' | 'think-freely' | 'free-play';

export type HintLevel = 'off' | 'light' | 'full';

export type CaseProgressStatus = 'not-started' | 'learning' | 'mastered';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type ThemeMode = 'dark' | 'light';

export type BoardThemeId =
  | 'tournament-green'
  | 'classic-wood'
  | 'slate-blue'
  | 'midnight';

export type PieceSetId = 'staunton' | 'neo' | 'merida';

export type MoveClassification =
  | 'book'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export type OpeningDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type OpeningCategory =
  | '1.e4 Openings'
  | '1.d4 Openings'
  | 'Flank Openings'
  | 'Gambits'
  | 'Defenses';

export interface ArrowOverlay {
  from: string;
  to: string;
  color?: string;
}

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  lightSquare: string;
  darkSquare: string;
  highlightLastMove: string;
  highlightSelected: string;
  coordLight: string;
  coordDark: string;
}

export interface SkillCopy {
  beginner: string;
  intermediate: string;
  advanced: string;
}

export interface CaseStepNote {
  /** Short 1-3 sentence warm spoken instruction or reaction */
  spoken: SkillCopy;
  /** Deeper explanation when user clicks "Explain more" */
  explainMore: SkillCopy;
  /** What the opponent is likely trying to do next */
  opponentPlan?: SkillCopy;
}

export interface OpeningCase {
  id: string;
  caseNumber: number;
  title: string;
  popularityLabel: string;
  popularityPct?: number;
  isRare?: boolean;
  introSpoken: SkillCopy;
  opponentIdea: SkillCopy;
  movesSan: string[];
  /** Keyed by 0-based ply index in movesSan */
  stepNotes: Record<number, CaseStepNote>;
}

export interface OpeningEntry {
  id: string;
  eco: string;
  name: string;
  /** Plain-language beginner-friendly title/subtitle */
  plainSubtitle?: string;
  category: OpeningCategory;
  difficulty: OpeningDifficulty;
  /** Primary perspective this opening is usually studied from */
  recommendedSide: PlayerColor;
  /** Space-separated SAN moves (e.g. "e4 e5 Nf3 Nc6 Bc4") */
  movesSan: string[];
  /** Normalized EPD (first 4 FEN fields) of the resulting position */
  epd?: string;
  summary: string;
  isCurated?: boolean;
  /** Numbered opponent-reply cases for Learn & Practice */
  cases?: OpeningCase[];
}

export interface MoveRecord {
  ply: number;
  moveNumber: number;
  color: PlayerColor;
  san: string;
  uci: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  classification?: MoveClassification;
  evalCp?: number;
  evalMate?: number;
}

export interface EngineLine {
  multipv: number;
  depth: number;
  scoreCp?: number;
  scoreMate?: number;
  pvUci: string[];
  pvSan: string[];
}

export interface EngineEvaluation {
  fen: string;
  depth: number;
  bestMoveUci?: string;
  lines: EngineLine[];
  /** White's win probability from 0 to 100 */
  winPctWhite: number;
}

export interface ExplorerMoveStat {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
  averageRating?: number;
}

export interface PositionStats {
  white: number;
  draws: number;
  black: number;
  totalGames: number;
  source: 'lichess' | 'engine-estimate';
  topMoves: ExplorerMoveStat[];
}

export interface CoachMessage {
  id: string;
  ply: number;
  sender: 'coach' | 'user' | 'system';
  classification?: MoveClassification;
  title?: string;
  body: string;
  explainMore?: string;
  opponentPlan?: string;
  suggestedMove?: {
    san: string;
    from: string;
    to: string;
  };
  timestamp: number;
}

export interface VoiceSettings {
  enabled: boolean;
  voiceURI: string;
  rate: number;
  pitch: number;
}

export interface UserSettings {
  skillLevel: SkillLevel;
  theme: ThemeMode;
  boardTheme: BoardThemeId;
  pieceSet: PieceSetId;
  soundEnabled: boolean;
  showCoordinates: boolean;
  showEvalBar: boolean;
  freePlayStrength: number; // 1 (Beginner) to 20 (Master)
  voice: VoiceSettings;
  onboardingCompleted: boolean;
}

export interface MistakeRecord {
  id: string;
  openingId: string;
  openingName: string;
  fen: string;
  playedSan: string;
  bestSan: string;
  bestFrom: string;
  bestTo: string;
  classification: MoveClassification;
  explanation: string;
  createdAt: number;
}

export interface OpeningProgress {
  openingId: string;
  /** 0..100 */
  masteryPct: number;
  attempts: number;
  completedRuns: number;
  bestAccuracy: number;
  lastPracticedAt?: number;
}

export interface DailyAccuracyPoint {
  date: string; // YYYY-MM-DD
  accuracy: number;
  moves: number;
}

export interface LastSession {
  openingId: string;
  caseId?: string;
  mode: AppMode;
  side: PlayerColor;
  updatedAt: number;
}

export interface UserProgress {
  gamesPlayed: number;
  totalMoves: number;
  accurateMoves: number;
  currentStreakDays: number;
  lastActiveDate?: string;
  favorites: string[];
  openings: Record<string, OpeningProgress>;
  caseStatuses: Record<string, Record<string, CaseProgressStatus>>;
  mistakes: MistakeRecord[];
  accuracyHistory: DailyAccuracyPoint[];
  lastSession?: LastSession;
}
