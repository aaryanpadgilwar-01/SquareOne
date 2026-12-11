import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  FlipVertical2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Redo2,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { soundService } from './audio/soundEffects';
import { coachService, resolveMoveSquares } from './coach/coachService';
import { detectGameStyle } from './coach/gameStyle';
import { Chessboard } from './components/board/Chessboard';
import { EvalBar } from './components/board/EvalBar';
import { CoachMood } from './components/coach/CoachAvatar';
import { CoachCaptionCard } from './components/coach/CoachCaptionCard';
import { ProgressDashboard } from './components/dashboard/ProgressDashboard';
import { HomeScreen } from './components/home/HomeScreen';
import { ActiveScreen, TopBar } from './components/layout/TopBar';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { PieceTutorialModal } from './components/modals/PieceTutorialModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { OpeningListPanel } from './components/panels/OpeningListPanel';
import { RightPanel, RightTabId } from './components/panels/RightPanel';
import { engineService, EngineStatus } from './engine/engineService';
import { fetchLichessExplorerStats } from './openings/explorerClient';
import {
  ALL_OPENINGS,
  isBookMoveInPosition,
  matchOpeningByMoves,
  resolveCasesForOpening,
} from './openings/openingService';
import {
  isClassificationAccurate,
  recordMistakeInProgress,
  storageService,
  updateCaseAndOpeningProgress,
  updateStreakAndAccuracy,
} from './storage/storageService';
import {
  AppMode,
  ArrowOverlay,
  EngineEvaluation,
  HintLevel,
  MistakeRecord,
  MoveRecord,
  OpeningCase,
  OpeningEntry,
  PlayerColor,
  PositionStats,
  UserProgress,
  UserSettings,
} from './types/chess';
import { voiceService } from './voice/voiceService';

const INITIAL_FEN = new Chess().fen();

function buildMovesFromSan(sans: string[]): MoveRecord[] {
  const c = new Chess();
  const list: MoveRecord[] = [];
  for (let i = 0; i < sans.length; i++) {
    const fenBefore = c.fen();
    try {
      const res = c.move(sans[i]);
      if (!res) break;
      const ply = i + 1;
      list.push({
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: res.color,
        san: res.san,
        uci: `${res.from}${res.to}${res.promotion ?? ''}`,
        from: res.from,
        to: res.to,
        fenBefore,
        fenAfter: c.fen(),
        classification: 'book',
      });
    } catch {
      break;
    }
  }
  return list;
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(() =>
    storageService.loadSettings()
  );
  const [progress, setProgress] = useState<UserProgress>(() =>
    storageService.loadProgress()
  );

  const [screen, setScreen] = useState<ActiveScreen>('home');
  const [mode, setMode] = useState<AppMode>('learn');
  const [focusMode, setFocusMode] = useState(false);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [mobileOpeningsOpen, setMobileOpeningsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pieceTutorialOpen, setPieceTutorialOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(
    () => !storageService.loadSettings().onboardingCompleted
  );

  const [selectedOpening, setSelectedOpening] = useState<OpeningEntry>(
    () =>
      ALL_OPENINGS.find((o) => o.id === 'italian-game') ?? ALL_OPENINGS[0]
  );
  const [cases, setCases] = useState<OpeningCase[]>([]);
  const [isLoadingCases, setIsLoadingCases] = useState(false);
  const [activeCase, setActiveCase] = useState<OpeningCase | null>(null);
  const [mixedPracticeActive, setMixedPracticeActive] = useState(false);

  const [learningSide, setLearningSide] = useState<PlayerColor>('w');
  const [orientation, setOrientation] = useState<PlayerColor>('w');
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [redoStack, setRedoStack] = useState<MoveRecord[]>([]);
  const [activePly, setActivePly] = useState<number>(0);
  const [sandboxStartPly, setSandboxStartPly] = useState<number>(0);
  const [customStartFen, setCustomStartFen] = useState<string | null>(null);

  const [hintLevel, setHintLevel] = useState<HintLevel>('full');
  const [practiceHintStage, setPracticeHintStage] = useState<0 | 1 | 2 | 3>(0);
  const [practiceMistakes, setPracticeMistakes] = useState(0);
  const [practiceUserMoves, setPracticeUserMoves] = useState(0);
  const [caseCompletedBanner, setCaseCompletedBanner] = useState<string | null>(
    null
  );

  const [rightTab, setRightTab] = useState<RightTabId>('cases');
  const [mobileTab, setMobileTab] = useState<RightTabId | 'openings'>('cases');
  const [arrows, setArrows] = useState<ArrowOverlay[]>([]);
  const [feedbackFlash, setFeedbackFlash] = useState<{
    square: string;
    kind: 'correct' | 'wrong';
    nonce: number;
  } | null>(null);

  const [evaluation, setEvaluation] = useState<EngineEvaluation | null>(null);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('idle');
  const [explorerStats, setExplorerStats] = useState<PositionStats | null>(null);

  // Voice & Coach Aria state
  const [caption, setCaption] = useState(
    'Pick an opening or a case, and I will walk you through every move out loud.'
  );
  const [explainMore, setExplainMore] = useState<string | undefined>(undefined);
  const [opponentPlan, setOpponentPlan] = useState<string | undefined>(undefined);
  const [suggestedMove, setSuggestedMove] = useState<
    { san: string; from: string; to: string } | undefined
  >(undefined);
  const [coachMood, setCoachMood] = useState<CoachMood>('neutral');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [isPredictingOpponent, setIsPredictingOpponent] = useState(false);
  const [reviewTargetMistake, setReviewTargetMistake] =
    useState<MistakeRecord | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const lastSpokenRef = useRef<string>('');
  const botTimerRef = useRef<number | null>(null);
  const evalCacheRef = useRef<Map<string, EngineEvaluation>>(new Map());
  const sessionUnlockedRef = useRef(false);

  // Persist settings and progress
  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    storageService.saveProgress(progress);
  }, [progress]);

  // Theme class sync
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [settings.theme]);

  useEffect(() => {
    soundService.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  useEffect(() => {
    return engineService.subscribeStatus(setEngineStatus);
  }, []);

  const speakLine = useCallback(
    (
      text: string,
      opts?: {
        explainMore?: string;
        opponentPlan?: string;
        suggestedMove?: { san: string; from: string; to: string };
        mood?: CoachMood;
        forceSpeak?: boolean;
      }
    ) => {
      setCaption(text);
      setExplainMore(opts?.explainMore);
      setOpponentPlan(opts?.opponentPlan);
      setSuggestedMove(opts?.suggestedMove);
      if (opts?.mood) setCoachMood(opts.mood);
      setLiveAnnouncement(text);
      lastSpokenRef.current = text;

      if (!settings.voice.enabled) {
        setIsSpeaking(false);
        setActiveWordIndex(null);
        return;
      }

      if (!sessionUnlockedRef.current && !opts?.forceSpeak) {
        return;
      }

      voiceService.speak(text, settings.voice, {
        onStart: () => {
          setIsSpeaking(true);
          setActiveWordIndex(0);
        },
        onWordIndex: (idx) => setActiveWordIndex(idx),
        onEnd: () => {
          setIsSpeaking(false);
          setActiveWordIndex(null);
        },
      });
    },
    [settings.voice]
  );

  const visibleMoves = useMemo(
    () => moves.slice(0, activePly),
    [moves, activePly]
  );

  const currentFen = useMemo(() => {
    if (activePly === 0 || moves.length === 0) {
      return customStartFen ?? INITIAL_FEN;
    }
    const record = moves[activePly - 1];
    return record ? record.fenAfter : customStartFen ?? INITIAL_FEN;
  }, [moves, activePly, customStartFen]);

  const lastMove = useMemo(() => {
    if (activePly === 0 || moves.length === 0) return null;
    const record = moves[activePly - 1];
    return record ? { from: record.from, to: record.to } : null;
  }, [moves, activePly]);

  const currentTurn = useMemo(() => new Chess(currentFen).turn(), [currentFen]);

  const gameStatus = useMemo(() => {
    const g = new Chess(currentFen);
    if (g.isCheckmate()) {
      return `Checkmate — ${g.turn() === 'w' ? 'Black' : 'White'} wins!`;
    }
    if (g.isStalemate()) return 'Stalemate — Draw';
    if (g.isDraw()) return 'Draw';
    if (g.inCheck()) {
      return `${g.turn() === 'w' ? 'White' : 'Black'} is in check`;
    }
    return `${g.turn() === 'w' ? 'White' : 'Black'} to move`;
  }, [currentFen]);

  const gameStyle = useMemo(
    () => detectGameStyle(visibleMoves, currentFen),
    [visibleMoves, currentFen]
  );

  const detectedOpening = useMemo(() => {
    if (visibleMoves.length === 0) return selectedOpening;
    return matchOpeningByMoves(visibleMoves.map((m) => m.san)) ?? selectedOpening;
  }, [visibleMoves, selectedOpening]);

  // Stockfish WASM live evaluation
  useEffect(() => {
    if (screen !== 'workspace') return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void engineService
        .analyzePosition(currentFen, {
          depth: 12,
          multiPv: 3,
          onProgress: (partial) => {
            if (!cancelled && partial.fen === currentFen) {
              setEvaluation(partial);
            }
          },
        })
        .then((finalEval) => {
          if (!cancelled && finalEval.fen === currentFen) {
            evalCacheRef.current.set(currentFen, finalEval);
            setEvaluation(finalEval);
          }
        })
        .catch(() => undefined);
    }, 130);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [currentFen, screen]);

  // Lichess Explorer Stats with local cache & engine fallback
  useEffect(() => {
    if (screen !== 'workspace') return;
    let cancelled = false;
    void fetchLichessExplorerStats(currentFen).then((stats) => {
      if (!cancelled) {
        setExplorerStats(stats);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentFen, screen]);

  const effectiveStats = useMemo<PositionStats | null>(() => {
    if (explorerStats) return explorerStats;
    if (!evaluation) return null;
    const whitePct = evaluation.winPctWhite;
    const closeness = 1 - Math.abs(whitePct - 50) / 50;
    const drawPct = Math.round(18 + closeness * 24);
    const remaining = 100 - drawPct;
    const white = Math.round((whitePct / 100) * remaining);
    const black = Math.max(0, 100 - drawPct - white);
    return {
      white,
      draws: drawPct,
      black,
      totalGames: 100,
      source: 'engine-estimate',
      topMoves: [],
    };
  }, [explorerStats, evaluation]);

  // Load cases whenever selectedOpening changes
  useEffect(() => {
    let cancelled = false;
    setIsLoadingCases(true);
    void resolveCasesForOpening(selectedOpening)
      .then((resolved) => {
        if (cancelled) return;
        setCases(resolved);
        setActiveCase((prev) =>
          prev && resolved.some((c) => c.id === prev.id)
            ? prev
            : resolved[0] ?? null
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCases(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedOpening]);

  // Helper to prompt user's next move in Learn mode
  const promptLearnMove = useCallback(
    (
      opening: OpeningEntry,
      caseItem: OpeningCase,
      plyIdx: number,
      fen: string,
      prefixText?: string
    ) => {
      if (plyIdx >= caseItem.movesSan.length) return;
      const expectedSan = caseItem.movesSan[plyIdx];
      const prompt = coachService.getPreMovePrompt({
        opening,
        activeCase: caseItem,
        plyIndex: plyIdx,
        expectedSan,
        fen,
        skillLevel: settings.skillLevel,
      });

      const fullCaption = prefixText
        ? `${prefixText} ${prompt.caption}`
        : prompt.caption;

      speakLine(fullCaption, {
        explainMore: prompt.explainMore,
        opponentPlan: prompt.opponentPlan,
        suggestedMove: prompt.suggestedMove,
        mood: 'neutral',
      });
    },
    [settings.skillLevel, speakLine]
  );

  // Start / reset a specific Case in Learn or Practice mode
  const startCaseSession = useCallback(
    (
      opening: OpeningEntry,
      caseItem: OpeningCase,
      targetMode: 'learn' | 'practice',
      side: PlayerColor,
      announceCase = true
    ) => {
      if (botTimerRef.current) {
        window.clearTimeout(botTimerRef.current);
      }
      sessionUnlockedRef.current = true;
      setScreen('workspace');
      setMode(targetMode);
      setSelectedOpening(opening);
      setActiveCase(caseItem);
      setLearningSide(side);
      setOrientation(side);
      setCustomStartFen(null);
      setMoves([]);
      setRedoStack([]);
      setActivePly(0);
      setArrows([]);
      setFeedbackFlash(null);
      setCaseCompletedBanner(null);
      setIsPredictingOpponent(false);
      setReviewTargetMistake(null);
      setPracticeHintStage(0);
      setPracticeMistakes(0);
      setPracticeUserMoves(0);
      setHintLevel(targetMode === 'learn' ? 'full' : 'off');

      setProgress((prev) => ({
        ...prev,
        lastSession: {
          openingId: opening.id,
          caseId: caseItem.id,
          mode: targetMode,
          side,
          updatedAt: Date.now(),
        },
      }));

      const intro = announceCase
        ? caseItem.introSpoken[settings.skillLevel]
        : `Ready to practice ${caseItem.title}.`;

      if (targetMode === 'practice') {
        speakLine(
          `${intro} Your turn — play from memory as ${
            side === 'w' ? 'White' : 'Black'
          }.`,
          { mood: 'neutral', forceSpeak: true }
        );
      } else {
        // In Learn mode, if White is the user (ply 0), prompt move 1 right after intro;
        // if Black is the user, auto-play move 1 after a short pause!
        if (side === 'w') {
          const expectedSan = caseItem.movesSan[0];
          const prompt = coachService.getPreMovePrompt({
            opening,
            activeCase: caseItem,
            plyIndex: 0,
            expectedSan,
            fen: INITIAL_FEN,
            skillLevel: settings.skillLevel,
          });
          speakLine(`${intro} ${prompt.caption}`, {
            explainMore: prompt.explainMore,
            opponentPlan: prompt.opponentPlan,
            suggestedMove: prompt.suggestedMove,
            mood: 'happy',
            forceSpeak: true,
          });
        } else {
          speakLine(intro, { mood: 'happy', forceSpeak: true });
        }
      }
    },
    [settings.skillLevel, speakLine]
  );

  // Automatic opposite-side play in Learn & Practice modes
  useEffect(() => {
    if (screen !== 'workspace') return;
    if (mode !== 'learn' && mode !== 'practice') return;
    if (!activeCase || customStartFen) return;
    if (activePly >= activeCase.movesSan.length) return;
    if (isPredictingOpponent) return;

    const chess = new Chess(currentFen);
    if (chess.isGameOver()) return;

    // Only auto-play when it is the OPPOSITE color's turn
    if (chess.turn() === learningSide) return;

    const nextSan = activeCase.movesSan[activePly];
    if (!nextSan) return;

    botTimerRef.current = window.setTimeout(() => {
      const c = new Chess(currentFen);
      try {
        const res = c.move(nextSan);
        if (!res) return;

        const nextPly = activePly + 1;
        const rec: MoveRecord = {
          ply: nextPly,
          moveNumber: Math.ceil(nextPly / 2),
          color: res.color,
          san: res.san,
          uci: `${res.from}${res.to}${res.promotion ?? ''}`,
          from: res.from,
          to: res.to,
          fenBefore: currentFen,
          fenAfter: c.fen(),
          classification: 'book',
        };

        if (c.inCheck()) soundService.play('check');
        else if (res.san === 'O-O' || res.san === 'O-O-O') soundService.play('castle');
        else if (res.captured) soundService.play('capture');
        else soundService.play('move');

        setMoves((prev) => [...prev.slice(0, activePly), rec]);
        setActivePly(nextPly);
        setArrows([]);

        const oppNarration = coachService.getOpponentMoveNarration({
          activeCase,
          plyIndex: activePly,
          playedSan: res.san,
          skillLevel: settings.skillLevel,
          opponentColor: res.color,
        });

        // Check if case finished right on opponent's move
        if (nextPly >= activeCase.movesSan.length) {
          setCaseCompletedBanner(
            `Completed ${activeCase.title}!`
          );
          setProgress((prev) =>
            updateCaseAndOpeningProgress(
              prev,
              selectedOpening.id,
              activeCase.id,
              cases.length,
              mode === 'practice' && practiceMistakes <= 1
                ? 'mastered'
                : 'learning',
              mode === 'practice'
                ? Math.round(
                    ((Math.max(1, practiceUserMoves) - practiceMistakes) /
                      Math.max(1, practiceUserMoves)) *
                      100
                  )
                : undefined
            )
          );
          soundService.play('success');
          speakLine(
            `${oppNarration.caption} You finished this case! Great work.`,
            { mood: 'celebrate' }
          );
          return;
        }

        if (mode === 'learn') {
          promptLearnMove(
            selectedOpening,
            activeCase,
            nextPly,
            c.fen(),
            oppNarration.caption
          );
        } else {
          speakLine(`${oppNarration.caption} Your turn.`, {
            mood: 'neutral',
          });
        }
      } catch {
        // Ignore invalid sequence
      }
    }, 600);

    return () => {
      if (botTimerRef.current) {
        window.clearTimeout(botTimerRef.current);
      }
    };
  }, [
    screen,
    mode,
    activeCase,
    customStartFen,
    activePly,
    currentFen,
    learningSide,
    isPredictingOpponent,
    settings.skillLevel,
    selectedOpening,
    cases.length,
    practiceMistakes,
    practiceUserMoves,
    promptLearnMove,
    speakLine,
  ]);

  // Automatic Stockfish Bot Reply in Free Play ("Play vs Bot") mode
  useEffect(() => {
    if (screen !== 'workspace' || mode !== 'free-play') return;
    if (isPredictingOpponent) return;

    const chess = new Chess(currentFen);
    if (chess.isGameOver()) return;
    if (chess.turn() === learningSide) return;

    let cancelled = false;
    botTimerRef.current = window.setTimeout(async () => {
      const botUci = await engineService.pickBotMove(
        currentFen,
        settings.freePlayStrength,
        450
      );
      if (cancelled || !botUci || botUci.length < 4) return;

      const c = new Chess(currentFen);
      try {
        const res = c.move({
          from: botUci.slice(0, 2),
          to: botUci.slice(2, 4),
          promotion:
            botUci.length > 4
              ? (botUci[4] as 'q' | 'r' | 'b' | 'n')
              : undefined,
        });
        if (!res) return;

        const nextPly = activePly + 1;
        const rec: MoveRecord = {
          ply: nextPly,
          moveNumber: Math.ceil(nextPly / 2),
          color: res.color,
          san: res.san,
          uci: botUci,
          from: res.from,
          to: res.to,
          fenBefore: currentFen,
          fenAfter: c.fen(),
        };

        if (c.inCheck()) soundService.play('check');
        else if (res.san === 'O-O' || res.san === 'O-O-O') soundService.play('castle');
        else if (res.captured) soundService.play('capture');
        else soundService.play('move');

        setMoves((prev) => [...prev.slice(0, activePly), rec]);
        setActivePly(nextPly);

        if (c.isCheckmate()) {
          speakLine('Checkmate! Want to review where the game turned?', {
            mood: 'warning',
          });
        }
      } catch {
        // Ignore
      }
    }, 450);

    return () => {
      cancelled = true;
      if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    };
  }, [
    screen,
    mode,
    currentFen,
    learningSide,
    activePly,
    settings.freePlayStrength,
    isPredictingOpponent,
    speakLine,
  ]);

  // Compute blinking hint move squares for Board
  const activeHintMove = useMemo(() => {
    if (mode === 'learn' && activeCase && !customStartFen) {
      if (activePly >= activeCase.movesSan.length) return null;
      if (currentTurn !== learningSide) return null;
      const expectedSan = activeCase.movesSan[activePly];
      const resolved = resolveMoveSquares(currentFen, expectedSan);
      return resolved ? { from: resolved.from, to: resolved.to } : null;
    }

    if (mode === 'practice' && activeCase && practiceHintStage > 0) {
      if (activePly >= activeCase.movesSan.length) return null;
      if (currentTurn !== learningSide) return null;
      const expectedSan = activeCase.movesSan[activePly];
      const resolved = resolveMoveSquares(currentFen, expectedSan);
      return resolved ? { from: resolved.from, to: resolved.to } : null;
    }

    return null;
  }, [
    mode,
    activeCase,
    customStartFen,
    activePly,
    currentTurn,
    learningSide,
    currentFen,
    practiceHintStage,
  ]);

  const effectiveBoardHintLevel = useMemo<HintLevel>(() => {
    if (mode === 'learn') return hintLevel;
    if (mode === 'practice') {
      if (practiceHintStage === 1) return 'light';
      if (practiceHintStage >= 2) return 'full';
      return 'off';
    }
    return 'off';
  }, [mode, hintLevel, practiceHintStage]);

  const boardArrows = useMemo<ArrowOverlay[]>(() => {
    if (arrows.length > 0) return arrows;
    if (effectiveBoardHintLevel === 'full' && activeHintMove) {
      return [
        {
          from: activeHintMove.from,
          to: activeHintMove.to,
          color: 'rgba(16, 185, 129, 0.52)',
        },
      ];
    }
    return [];
  }, [arrows, effectiveBoardHintLevel, activeHintMove]);

  const handleBoardMove = useCallback(
    (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => {
      sessionUnlockedRef.current = true;
      const baseMoves = moves.slice(0, activePly);
      const baseFen =
        baseMoves.length > 0
          ? baseMoves[baseMoves.length - 1].fenAfter
          : customStartFen ?? INITIAL_FEN;
      const chess = new Chess(baseFen);

      let result;
      try {
        result = chess.move({ from, to, promotion });
      } catch {
        soundService.play('illegal');
        return false;
      }
      if (!result) {
        soundService.play('illegal');
        return false;
      }

      // Handle "Think from the opponent's side" prediction check
      if (isPredictingOpponent) {
        setIsPredictingOpponent(false);
        const caseReplySan =
          activeCase && activePly < activeCase.movesSan.length
            ? activeCase.movesSan[activePly]
            : undefined;
        const evalCheck = coachService.evaluateOpponentPrediction({
          predictedSan: result.san,
          actualBestSan: evaluation?.lines[0]?.pvSan[0],
          caseReplySan,
          evaluation,
          skillLevel: settings.skillLevel,
        });
        setFeedbackFlash({
          square: result.to,
          kind: evalCheck.isAccurate ? 'correct' : 'wrong',
          nonce: Date.now(),
        });
        soundService.play(evalCheck.isAccurate ? 'success' : 'move');
        speakLine(evalCheck.caption, {
          mood: evalCheck.isAccurate ? 'celebrate' : 'neutral',
          forceSpeak: true,
        });
        return false; // Snap back after grading prediction
      }

      // Review Mistake puzzle check
      if (reviewTargetMistake) {
        const isBest = result.san === reviewTargetMistake.bestSan;
        if (!isBest) {
          setFeedbackFlash({
            square: result.to,
            kind: 'wrong',
            nonce: Date.now(),
          });
          soundService.play('illegal');
          speakLine(
            `Not quite. Remember the stronger move here is ${reviewTargetMistake.bestSan}.`,
            {
              suggestedMove: {
                san: reviewTargetMistake.bestSan,
                from: reviewTargetMistake.bestFrom,
                to: reviewTargetMistake.bestTo,
              },
              mood: 'warning',
              forceSpeak: true,
            }
          );
          return false;
        }
        setReviewTargetMistake(null);
        setFeedbackFlash({
          square: result.to,
          kind: 'correct',
          nonce: Date.now(),
        });
        soundService.play('success');
        speakLine(
          `Yes! ${reviewTargetMistake.bestSan} fixes the slip cleanly. Feel free to keep exploring from here.`,
          { mood: 'celebrate', forceSpeak: true }
        );
      }

      // Learn / Practice strict Case enforcement
      if ((mode === 'learn' || mode === 'practice') && activeCase && !customStartFen) {
        const expectedSan = activeCase.movesSan[activePly];
        if (expectedSan && result.san !== expectedSan) {
          setFeedbackFlash({
            square: result.to,
            kind: 'wrong',
            nonce: Date.now(),
          });
          soundService.play('illegal');

          if (mode === 'practice') {
            setPracticeMistakes((m) => m + 1);
            setPracticeUserMoves((u) => u + 1);
            const resolved = resolveMoveSquares(baseFen, expectedSan);
            setProgress((prev) => {
              const updated = updateStreakAndAccuracy(prev, false);
              if (!resolved) return updated;
              return recordMistakeInProgress(updated, {
                openingId: selectedOpening.id,
                openingName: selectedOpening.name,
                fen: baseFen,
                playedSan: result.san,
                bestSan: resolved.san,
                bestFrom: resolved.from,
                bestTo: resolved.to,
                classification: 'mistake',
                explanation: `In ${activeCase.title}, ${resolved.san} is the key move.`,
              });
            });
          }

          const reaction = coachService.getUserMoveReaction({
            playedSan: result.san,
            expectedSan,
            fenBefore: baseFen,
            fenAfter: chess.fen(),
            moverColor: result.color,
            isBookMove: false,
            activeCase,
            plyIndex: activePly,
            skillLevel: settings.skillLevel,
            mode,
          });

          speakLine(reaction.caption, {
            explainMore: reaction.explainMore,
            suggestedMove: reaction.suggestedMove,
            mood: 'warning',
            forceSpeak: true,
          });
          return false;
        }
      }

      // Move accepted! Commit to board history
      const isBook = isBookMoveInPosition(baseFen, result.san);
      const evalBefore = evalCacheRef.current.get(baseFen) ?? evaluation;

      if (chess.inCheck()) soundService.play('check');
      else if (result.san === 'O-O' || result.san === 'O-O-O') soundService.play('castle');
      else if (result.captured) soundService.play('capture');
      else soundService.play('move');

      const nextPly = baseMoves.length + 1;
      const newRecord: MoveRecord = {
        ply: nextPly,
        moveNumber: Math.ceil(nextPly / 2),
        color: result.color,
        san: result.san,
        uci: `${result.from}${result.to}${result.promotion ?? ''}`,
        from: result.from,
        to: result.to,
        fenBefore: baseFen,
        fenAfter: chess.fen(),
        classification: isBook ? 'book' : undefined,
      };

      setMoves([...baseMoves, newRecord]);
      setRedoStack([]);
      setActivePly(nextPly);
      setArrows([]);
      setPracticeHintStage(0);

      if (mode === 'learn' || mode === 'practice') {
        setFeedbackFlash({
          square: result.to,
          kind: 'correct',
          nonce: Date.now(),
        });
        if (mode === 'practice') {
          setPracticeUserMoves((u) => u + 1);
        }
      }

      // Learn / Practice case completion or reaction
      if ((mode === 'learn' || mode === 'practice') && activeCase && !customStartFen) {
        const expectedSan = activeCase.movesSan[activePly];
        const reaction = coachService.getUserMoveReaction({
          playedSan: result.san,
          expectedSan,
          fenBefore: baseFen,
          fenAfter: chess.fen(),
          moverColor: result.color,
          isBookMove: true,
          activeCase,
          plyIndex: activePly,
          skillLevel: settings.skillLevel,
          mode,
        });

        setProgress((prev) => updateStreakAndAccuracy(prev, true));

        if (nextPly >= activeCase.movesSan.length) {
          const totalU = Math.max(1, practiceUserMoves + (mode === 'practice' ? 1 : 0));
          const acc = Math.max(
            0,
            Math.round(((totalU - practiceMistakes) / totalU) * 100)
          );
          const newStatus =
            mode === 'practice' && practiceMistakes <= 1
              ? 'mastered'
              : 'learning';

          setProgress((prev) => ({
            ...updateCaseAndOpeningProgress(
              prev,
              selectedOpening.id,
              activeCase.id,
              cases.length,
              newStatus,
              mode === 'practice' ? acc : undefined
            ),
            gamesPlayed: prev.gamesPlayed + 1,
          }));

          soundService.play('success');
          setCaseCompletedBanner(
            mode === 'practice'
              ? `Case complete! Score: ${acc}% (${practiceMistakes} ${
                  practiceMistakes === 1 ? 'slip' : 'slips'
                })`
              : `Completed ${activeCase.title}!`
          );
          speakLine(
            `${reaction.caption} You completed this case!`,
            {
              explainMore: reaction.explainMore,
              mood: 'celebrate',
              forceSpeak: true,
            }
          );
        } else {
          speakLine(reaction.caption, {
            explainMore: reaction.explainMore,
            opponentPlan: reaction.opponentPlan,
            mood: 'happy',
          });
        }
        return true;
      }

      // Think Freely / Play vs Bot async engine classification
      const fenAfterMove = chess.fen();
      void engineService
        .analyzePosition(fenAfterMove, { depth: 10, multiPv: 1 })
        .then((evalAfter) => {
          evalCacheRef.current.set(fenAfterMove, evalAfter);
          const reaction = coachService.getUserMoveReaction({
            playedSan: result.san,
            fenBefore: baseFen,
            fenAfter: fenAfterMove,
            moverColor: result.color,
            isBookMove: isBook,
            evalBefore,
            evalAfter,
            skillLevel: settings.skillLevel,
            mode,
          });

          setMoves((prev) =>
            prev.map((m) =>
              m.ply === nextPly
                ? { ...m, classification: reaction.classification }
                : m
            )
          );

          const accurate = isClassificationAccurate(reaction.classification);
          setProgress((prev) => {
            let next = updateStreakAndAccuracy(prev, accurate);
            if (
              !accurate &&
              reaction.classification &&
              reaction.suggestedMove &&
              mode === 'free-play'
            ) {
              next = recordMistakeInProgress(next, {
                openingId: detectedOpening.id,
                openingName: detectedOpening.name,
                fen: baseFen,
                playedSan: result.san,
                bestSan: reaction.suggestedMove.san,
                bestFrom: reaction.suggestedMove.from,
                bestTo: reaction.suggestedMove.to,
                classification: reaction.classification,
                explanation: reaction.caption,
              });
            }
            return next;
          });

          const shouldSpeak =
            mode === 'think-freely' ||
            reaction.classification === 'mistake' ||
            reaction.classification === 'blunder' ||
            reaction.classification === 'inaccuracy' ||
            nextPly <= 6;

          if (shouldSpeak) {
            speakLine(reaction.caption, {
              explainMore: reaction.explainMore,
              opponentPlan: reaction.opponentPlan,
              suggestedMove: reaction.suggestedMove,
              mood: accurate ? 'happy' : 'warning',
            });
          }
        })
        .catch(() => undefined);

      return true;
    },
    [
      moves,
      activePly,
      customStartFen,
      isPredictingOpponent,
      activeCase,
      evaluation,
      settings.skillLevel,
      reviewTargetMistake,
      mode,
      selectedOpening,
      cases.length,
      practiceMistakes,
      practiceUserMoves,
      detectedOpening,
      speakLine,
    ]
  );

  // Switch between modes cleanly
  const handleSelectMode = useCallback(
    (nextMode: AppMode, openingOverride?: OpeningEntry) => {
      if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
      voiceService.stop();
      setScreen('workspace');
      setCaseCompletedBanner(null);
      setIsPredictingOpponent(false);
      setReviewTargetMistake(null);

      const op = openingOverride ?? selectedOpening;
      if (openingOverride) {
        setSelectedOpening(openingOverride);
      }

      if (nextMode === 'learn' || nextMode === 'practice') {
        const targetCase =
          (openingOverride ? openingOverride.cases?.[0] : activeCase) ??
          cases[0] ??
          null;
        if (targetCase) {
          startCaseSession(
            op,
            targetCase,
            nextMode,
            op.recommendedSide,
            true
          );
          return;
        }
        setMode(nextMode);
        setHintLevel(nextMode === 'learn' ? 'full' : 'off');
        setLearningSide(op.recommendedSide);
        setOrientation(op.recommendedSide);
        return;
      }

      if (nextMode === 'think-freely') {
        setMode('think-freely');
        setMixedPracticeActive(false);
        setCustomStartFen(null);
        setSandboxStartPly(activePly);
        setHintLevel('off');
        speakLine(
          'Welcome to Think Freely! Move pieces for both sides to explore ideas, and ask me anytime.',
          { mood: 'happy', forceSpeak: true }
        );
        return;
      }

      // Free play vs Bot
      setMode('free-play');
      setMixedPracticeActive(false);
      setCustomStartFen(null);
      setMoves([]);
      setRedoStack([]);
      setActivePly(0);
      setArrows([]);
      setOrientation(learningSide);
      setProgress((p) => ({ ...p, gamesPlayed: p.gamesPlayed + 1 }));
      speakLine(
        `Let us play a full game! You have ${
          learningSide === 'w' ? 'White' : 'Black'
        }, and I am playing at level ${settings.freePlayStrength}.`,
        { mood: 'happy', forceSpeak: true }
      );
    },
    [
      selectedOpening,
      activeCase,
      cases,
      activePly,
      learningSide,
      settings.freePlayStrength,
      startCaseSession,
      speakLine,
    ]
  );

  const handleSelectOpening = useCallback(
    (opening: OpeningEntry) => {
      setMixedPracticeActive(false);
      setSelectedOpening(opening);
      setLearningSide(opening.recommendedSide);
      setOrientation(opening.recommendedSide);
      setRightTab('cases');
      void resolveCasesForOpening(opening).then((resolved) => {
        setCases(resolved);
        const firstCase = resolved[0];
        if (firstCase) {
          startCaseSession(
            opening,
            firstCase,
            mode === 'practice' ? 'practice' : 'learn',
            opening.recommendedSide,
            true
          );
        }
      });
    },
    [mode, startCaseSession]
  );

  const handleStartMixedPractice = useCallback(() => {
    if (cases.length === 0) return;
    setMixedPracticeActive(true);
    const randomCase = cases[Math.floor(Math.random() * cases.length)];
    startCaseSession(
      selectedOpening,
      randomCase,
      'practice',
      learningSide,
      true
    );
  }, [cases, selectedOpening, learningSide, startCaseSession]);

  const handleNextMixedOrSequentialCase = useCallback(() => {
    if (cases.length === 0) return;
    if (mixedPracticeActive && cases.length > 1) {
      const pool = cases.filter((c) => c.id !== activeCase?.id);
      const next = pool[Math.floor(Math.random() * pool.length)] ?? cases[0];
      startCaseSession(selectedOpening, next, 'practice', learningSide, true);
      return;
    }
    const idx = cases.findIndex((c) => c.id === activeCase?.id);
    const next = cases[(idx + 1) % cases.length];
    startCaseSession(
      selectedOpening,
      next,
      mode === 'practice' ? 'practice' : 'learn',
      learningSide,
      true
    );
  }, [
    cases,
    mixedPracticeActive,
    activeCase,
    selectedOpening,
    learningSide,
    mode,
    startCaseSession,
  ]);

  const handleTryOwnIdeaFromHere = useCallback(() => {
    setMode('think-freely');
    setMixedPracticeActive(false);
    setSandboxStartPly(activePly);
    setArrows([]);
    speakLine(
      'Switched to Think Freely from this exact position. Move both sides to test your own ideas!',
      { mood: 'happy', forceSpeak: true }
    );
  }, [activePly, speakLine]);

  const handleAskIdea = useCallback(() => {
    const answer = coachService.getPositionIdeaAnswer({
      fen: currentFen,
      moves: visibleMoves,
      evaluation,
      opening: detectedOpening,
      skillLevel: settings.skillLevel,
    });
    if (answer.suggestedMove) {
      setArrows([
        {
          from: answer.suggestedMove.from,
          to: answer.suggestedMove.to,
          color: 'rgba(16, 185, 129, 0.85)',
        },
      ]);
    }
    speakLine(answer.caption, {
      explainMore: answer.explainMore,
      suggestedMove: answer.suggestedMove,
      mood: 'thinking',
      forceSpeak: true,
    });
  }, [currentFen, visibleMoves, evaluation, detectedOpening, settings.skillLevel, speakLine]);

  const handleUndo = useCallback(() => {
    if (activePly === 0) return;
    const removed = moves[activePly - 1];
    setActivePly((p) => Math.max(0, p - 1));
    if (removed) {
      setRedoStack((r) => [removed, ...r]);
    }
    setArrows([]);
  }, [activePly, moves]);

  const handleRedo = useCallback(() => {
    if (activePly < moves.length) {
      setActivePly((p) => p + 1);
      return;
    }
    if (redoStack.length > 0) {
      const [next, ...rest] = redoStack;
      setMoves((m) => [...m, next]);
      setRedoStack(rest);
      setActivePly((p) => p + 1);
    }
  }, [activePly, moves.length, redoStack]);

  const handleTakeBackInFreePlay = useCallback(() => {
    if (activePly === 0) return;
    const targetPly =
      currentTurn === learningSide
        ? Math.max(0, activePly - 2)
        : Math.max(0, activePly - 1);
    setMoves((prev) => prev.slice(0, targetPly));
    setActivePly(targetPly);
    setArrows([]);
    speakLine('Took back the move. Try a stronger continuation!', {
      mood: 'neutral',
      forceSpeak: true,
    });
  }, [activePly, currentTurn, learningSide, speakLine]);

  const handleReviewMistake = useCallback(
    (mistake: MistakeRecord) => {
      setScreen('workspace');
      setMode('think-freely');
      setCustomStartFen(mistake.fen);
      setMoves([]);
      setRedoStack([]);
      setActivePly(0);
      setReviewTargetMistake(mistake);
      const turn = new Chess(mistake.fen).turn();
      setOrientation(turn);
      setArrows([]);
      speakLine(
        `Reviewing ${mistake.openingName}. Earlier you played ${mistake.playedSan}. Can you find the better move here?`,
        {
          suggestedMove: {
            san: mistake.bestSan,
            from: mistake.bestFrom,
            to: mistake.bestTo,
          },
          mood: 'thinking',
          forceSpeak: true,
        }
      );
    },
    [speakLine]
  );

  const handleRequestPracticeHint = useCallback(() => {
    if (!activeCase || activePly >= activeCase.movesSan.length) return;
    const expectedSan = activeCase.movesSan[activePly];
    const resolved = resolveMoveSquares(currentFen, expectedSan);
    if (!resolved) return;

    const nextStage = Math.min(3, practiceHintStage + 1) as 0 | 1 | 2 | 3;
    setPracticeHintStage(nextStage);

    if (nextStage === 1) {
      speakLine(`Hint: look at the piece on ${resolved.from}.`, {
        mood: 'thinking',
        forceSpeak: true,
      });
    } else if (nextStage === 2) {
      speakLine(
        `Hint: move the piece from ${resolved.from} to ${resolved.to}.`,
        { mood: 'thinking', forceSpeak: true }
      );
    } else {
      setArrows([
        {
          from: resolved.from,
          to: resolved.to,
          color: 'rgba(16, 185, 129, 0.9)',
        },
      ]);
      speakLine(`Play ${resolved.san}.`, {
        suggestedMove: resolved,
        mood: 'neutral',
        forceSpeak: true,
      });
    }
  }, [activeCase, activePly, currentFen, practiceHintStage, speakLine]);

  const handleToggleFavorite = useCallback((openingId: string) => {
    setProgress((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(openingId)
        ? prev.favorites.filter((id) => id !== openingId)
        : [...prev.favorites, openingId],
    }));
  }, []);

  const lastSessionOpening = useMemo(() => {
    if (!progress.lastSession) return null;
    return (
      ALL_OPENINGS.find((o) => o.id === progress.lastSession?.openingId) ?? null
    );
  }, [progress.lastSession]);

  const recommendedHomeOpening = useMemo(() => {
    const curated = ALL_OPENINGS.filter((o) => o.isCurated);
    return (
      curated.find((o) => (progress.openings[o.id]?.masteryPct ?? 0) < 80) ??
      curated[0]
    );
  }, [progress.openings]);

  const canPredictOpponent =
    (mode === 'learn' || mode === 'practice' || mode === 'think-freely') &&
    (mode === 'think-freely' || currentTurn !== learningSide || activePly > 0);

  const boardGridCols = focusMode
    ? 'grid-cols-1'
    : leftCollapsed && rightCollapsed
      ? 'lg:grid-cols-[minmax(0,1fr)]'
      : leftCollapsed
        ? 'lg:grid-cols-[minmax(0,1fr)_360px]'
        : rightCollapsed
          ? 'lg:grid-cols-[270px_minmax(0,1fr)]'
          : 'lg:grid-cols-[270px_minmax(0,1fr)_360px]';

  return (
    <div
      className={`flex h-dvh flex-col overflow-hidden ${
        settings.theme === 'dark'
          ? 'bg-slate-950 text-slate-100'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <TopBar
        screen={screen}
        mode={mode}
        theme={settings.theme}
        voiceEnabled={settings.voice.enabled}
        focusMode={focusMode}
        onGoHome={() => {
          voiceService.stop();
          setScreen('home');
        }}
        onChangeMode={(m) => handleSelectMode(m)}
        onToggleTheme={() =>
          setSettings((s) => ({
            ...s,
            theme: s.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        onToggleVoice={() => {
          const next = !settings.voice.enabled;
          if (!next) voiceService.stop();
          setSettings((s) => ({
            ...s,
            voice: { ...s.voice, enabled: next },
          }));
        }}
        onToggleFocusMode={() => setFocusMode((f) => !f)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleDashboard={() =>
          setScreen((s) => (s === 'dashboard' ? 'workspace' : 'dashboard'))
        }
        onOpenMobileOpenings={() => setMobileOpeningsOpen(true)}
      />

      {screen === 'home' && (
        <HomeScreen
          progress={progress}
          lastOpening={lastSessionOpening}
          recommendedOpening={recommendedHomeOpening}
          onStartMode={(m, op) => handleSelectMode(m, op)}
          onContinueLast={() => {
            const ls = progress.lastSession;
            if (!ls || !lastSessionOpening) return;
            if (ls.mode === 'learn' || ls.mode === 'practice') {
              void resolveCasesForOpening(lastSessionOpening).then((list) => {
                const c =
                  list.find((item) => item.id === ls.caseId) ?? list[0];
                if (c) {
                  startCaseSession(
                    lastSessionOpening,
                    c,
                    ls.mode as 'learn' | 'practice',
                    ls.side,
                    true
                  );
                }
              });
            } else {
              handleSelectMode(ls.mode, lastSessionOpening);
            }
          }}
          onOpenPieceTutorial={() => setPieceTutorialOpen(true)}
          onOpenDashboard={() => setScreen('dashboard')}
        />
      )}

      {screen === 'dashboard' && (
        <ProgressDashboard
          progress={progress}
          allOpenings={ALL_OPENINGS}
          onPracticeOpening={(op) => handleSelectMode('practice', op)}
          onReviewMistake={handleReviewMistake}
          onExportJson={() => storageService.exportAllJson()}
          onImportJson={(json) => {
            const imported = storageService.importAllJson(json);
            setSettings(imported.settings);
            setProgress(imported.progress);
          }}
          onClose={() => setScreen('workspace')}
        />
      )}

      {screen === 'workspace' && (
        <main className={`grid min-h-0 flex-1 grid-cols-1 ${boardGridCols}`}>
          {/* Left Panel (Desktop) */}
          {!focusMode && !leftCollapsed && (
            <div className="hidden min-h-0 border-r border-slate-800 lg:block">
              <OpeningListPanel
                openings={ALL_OPENINGS}
                selectedOpeningId={selectedOpening.id}
                favorites={progress.favorites}
                progressByOpening={progress.openings}
                onSelectOpening={handleSelectOpening}
                onToggleFavorite={handleToggleFavorite}
              />
            </div>
          )}

          {/* Center Board + Coach Workspace */}
          <section
            aria-label="Chessboard workspace"
            className="flex min-h-0 flex-col items-center overflow-y-auto px-3 py-2.5 sm:px-5 sm:py-3"
          >
            {/* Opening Header + Side Toggle + Collapse Buttons */}
            <div className="mb-2 flex w-full max-w-[620px] flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {!focusMode && (
                    <button
                      type="button"
                      onClick={() => setLeftCollapsed((c) => !c)}
                      aria-label={
                        leftCollapsed ? 'Show openings panel' : 'Hide openings panel'
                      }
                      className="hidden h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 hover:text-white lg:inline-flex"
                    >
                      {leftCollapsed ? (
                        <PanelLeftOpen className="h-3.5 w-3.5" />
                      ) : (
                        <PanelLeftClose className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}

                  <h1 className="font-display truncate text-sm font-extrabold sm:text-base">
                    {detectedOpening.plainSubtitle ?? detectedOpening.name}
                  </h1>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                    {detectedOpening.name} · {detectedOpening.eco}
                  </span>
                </div>

                {/* Step-by-step progress strip + Game Style */}
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  {(mode === 'learn' || mode === 'practice') && activeCase && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                      Case {activeCase.caseNumber} of {cases.length} · Move{' '}
                      {Math.min(activePly + 1, activeCase.movesSan.length)} of{' '}
                      {activeCase.movesSan.length}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-300">
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    {gameStyle.styleName}
                  </span>
                  <span>{gameStatus}</span>
                </div>
              </div>

              {/* Side Picker + Board Tools */}
              <div className="flex flex-wrap items-center gap-1">
                {!focusMode && (
                  <button
                    type="button"
                    onClick={() => setRightCollapsed((c) => !c)}
                    aria-label={
                      rightCollapsed ? 'Show analysis panel' : 'Hide analysis panel'
                    }
                    className="hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 hover:text-white lg:inline-flex"
                  >
                    {rightCollapsed ? (
                      <PanelRightOpen className="h-3.5 w-3.5" />
                    ) : (
                      <PanelRightClose className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}

                {mode !== 'think-freely' && (
                  <div className="flex rounded-lg border border-slate-700/80 bg-slate-900 p-0.5 text-[11px] font-semibold">
                    {(['w', 'b'] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => {
                          if (mode === 'free-play') {
                            setLearningSide(side);
                            setOrientation(side);
                            return;
                          }
                          if (activeCase) {
                            startCaseSession(
                              selectedOpening,
                              activeCase,
                              mode === 'practice' ? 'practice' : 'learn',
                              side,
                              false
                            );
                          }
                        }}
                        className={`rounded-md px-2 py-1 transition ${
                          learningSide === side
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {side === 'w' ? 'White' : 'Black'}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setOrientation((o) => (o === 'w' ? 'b' : 'w'))
                  }
                  aria-label="Flip board"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Subtle celebration banner when case finishes */}
            {caseCompletedBanner && (
              <div className="mb-2 flex w-full max-w-[620px] flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>{caseCompletedBanner}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeCase) {
                        startCaseSession(
                          selectedOpening,
                          activeCase,
                          'practice',
                          learningSide,
                          false
                        );
                      }
                    }}
                    className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                  >
                    Practice this case
                  </button>
                  {cases.length > 1 && (
                    <button
                      type="button"
                      onClick={handleNextMixedOrSequentialCase}
                      className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {mixedPracticeActive ? 'Next surprise case' : 'Next case'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Advantage Bar + Chessboard */}
            <div className="flex w-full max-w-[620px] items-stretch gap-2.5">
              {settings.showEvalBar && (
                <div
                  className="flex self-stretch py-0.5"
                  title="Advantage bar (Evaluation: White vs Black)"
                >
                  <EvalBar
                    winPctWhite={evaluation?.winPctWhite ?? 50}
                    scoreCp={evaluation?.lines[0]?.scoreCp}
                    scoreMate={evaluation?.lines[0]?.scoreMate}
                    orientation={orientation}
                    isLoading={engineStatus === 'loading'}
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <Chessboard
                  fen={currentFen}
                  orientation={orientation}
                  boardTheme={settings.boardTheme}
                  pieceSet={settings.pieceSet}
                  showCoordinates={settings.showCoordinates}
                  allowedSide={
                    isPredictingOpponent
                      ? 'both'
                      : mode === 'think-freely'
                        ? 'both'
                        : learningSide
                  }
                  lastMove={lastMove}
                  arrows={boardArrows}
                  hintMove={activeHintMove}
                  hintLevel={effectiveBoardHintLevel}
                  feedbackFlash={feedbackFlash}
                  onMove={handleBoardMove}
                />
              </div>
            </div>

            {/* Action & History Controls Bar */}
            <div className="mt-2 flex w-full max-w-[620px] flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActivePly(0)}
                  disabled={activePly === 0}
                  aria-label="Jump to start"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePly((p) => Math.max(0, p - 1))}
                  disabled={activePly === 0}
                  aria-label="Previous move"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePly((p) => Math.min(moves.length, p + 1))
                  }
                  disabled={activePly >= moves.length}
                  aria-label="Next move"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePly(moves.length)}
                  disabled={activePly >= moves.length}
                  aria-label="Jump to latest"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {mode === 'learn' && (
                  <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5 text-[11px]">
                    <span className="px-1.5 text-slate-400">
                      <Eye className="inline h-3 w-3 mr-0.5" />
                      Hint:
                    </span>
                    {(['off', 'light', 'full'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setHintLevel(lvl)}
                        className={`rounded-md px-2 py-0.5 font-semibold capitalize transition ${
                          hintLevel === lvl
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                )}

                {mode === 'think-freely' && (
                  <>
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={activePly === 0}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={handleRedo}
                      disabled={activePly >= moves.length && redoStack.length === 0}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                    >
                      <Redo2 className="h-3.5 w-3.5" />
                      Redo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const base = buildMovesFromSan(selectedOpening.movesSan);
                        setMoves(base);
                        setRedoStack([]);
                        setActivePly(base.length);
                        setCustomStartFen(null);
                        setArrows([]);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Opening pos ({sandboxStartPly > 0 ? 'reset' : 'base'})
                    </button>
                  </>
                )}

                {mode === 'free-play' && (
                  <button
                    type="button"
                    onClick={handleTakeBackInFreePlay}
                    disabled={activePly === 0}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-medium text-amber-300 hover:bg-slate-700 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Take back move
                  </button>
                )}

                {(mode === 'learn' || mode === 'practice') && (
                  <button
                    type="button"
                    onClick={handleTryOwnIdeaFromHere}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    <Sparkles className="h-3 w-3" />
                    Try your own idea
                  </button>
                )}
              </div>
            </div>

            {/* Coach Aria Spoken Caption Card (Always visible in Focus Mode & Mobile) */}
            <div className="mt-3 w-full max-w-[620px]">
              <CoachCaptionCard
                mode={mode}
                caption={caption}
                explainMore={explainMore}
                opponentPlan={opponentPlan}
                suggestedMove={suggestedMove}
                mood={coachMood}
                isSpeaking={isSpeaking}
                activeWordIndex={activeWordIndex}
                voiceEnabled={settings.voice.enabled}
                gameStyle={gameStyle}
                hintLevel={effectiveBoardHintLevel}
                canPredictOpponent={canPredictOpponent}
                isPredictingOpponent={isPredictingOpponent}
                onToggleVoice={() => {
                  const next = !settings.voice.enabled;
                  if (!next) voiceService.stop();
                  setSettings((s) => ({
                    ...s,
                    voice: { ...s.voice, enabled: next },
                  }));
                }}
                onReplayVoice={() => {
                  sessionUnlockedRef.current = true;
                  speakLine(lastSpokenRef.current || caption, {
                    explainMore,
                    opponentPlan,
                    suggestedMove,
                    forceSpeak: true,
                  });
                }}
                onShowMoveArrow={(from, to) =>
                  setArrows([
                    { from, to, color: 'rgba(16, 185, 129, 0.92)' },
                  ])
                }
                onAskIdea={handleAskIdea}
                onTogglePredictOpponent={() => {
                  const next = !isPredictingOpponent;
                  setIsPredictingOpponent(next);
                  if (next) {
                    speakLine(
                      'Play the move you think your opponent will reply with right now.',
                      { mood: 'thinking', forceSpeak: true }
                    );
                  }
                }}
                onRequestPracticeHint={handleRequestPracticeHint}
                practiceHintLabel={
                  practiceHintStage === 0
                    ? 'Hint (Piece)'
                    : practiceHintStage === 1
                      ? 'Hint (Square)'
                      : 'Show Move'
                }
              />
            </div>

            {/* Mobile Bottom Panel Tabs (< lg) */}
            {!focusMode && (
              <div className="mt-3 w-full max-w-[620px] rounded-2xl border border-slate-800 bg-slate-900/95 lg:hidden">
                <div className="grid grid-cols-5 border-b border-slate-800 p-1 text-[11px] font-semibold">
                  {(
                    [
                      { id: 'cases', label: 'Cases' },
                      { id: 'openings', label: 'Openings' },
                      { id: 'best-moves', label: 'Best' },
                      { id: 'moves', label: 'Moves' },
                      { id: 'stats', label: 'Stats' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMobileTab(t.id)}
                      className={`min-h-10 rounded-lg py-1.5 transition ${
                        mobileTab === t.id
                          ? 'bg-slate-800 text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {mobileTab === 'openings' ? (
                    <OpeningListPanel
                      openings={ALL_OPENINGS}
                      selectedOpeningId={selectedOpening.id}
                      favorites={progress.favorites}
                      progressByOpening={progress.openings}
                      onSelectOpening={handleSelectOpening}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ) : (
                    <RightPanel
                      activeTab={mobileTab}
                      onChangeTab={(t) => setMobileTab(t)}
                      moves={moves}
                      activePly={activePly}
                      onSelectPly={setActivePly}
                      onShowMoveArrow={(from, to) =>
                        setArrows([
                          { from, to, color: 'rgba(16, 185, 129, 0.9)' },
                        ])
                      }
                      evaluation={evaluation}
                      engineStatus={engineStatus}
                      positionStats={effectiveStats}
                      openingName={selectedOpening.name}
                      cases={cases}
                      activeCaseId={activeCase?.id ?? null}
                      caseStatuses={progress.caseStatuses[selectedOpening.id] ?? {}}
                      isLoadingCases={isLoadingCases}
                      onSelectCase={(c) =>
                        startCaseSession(
                          selectedOpening,
                          c,
                          'learn',
                          learningSide,
                          true
                        )
                      }
                      onPracticeCase={(c) =>
                        startCaseSession(
                          selectedOpening,
                          c,
                          'practice',
                          learningSide,
                          true
                        )
                      }
                      onStartMixedPractice={handleStartMixedPractice}
                    />
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right Panel (Desktop) */}
          {!focusMode && !rightCollapsed && (
            <div className="hidden min-h-0 border-l border-slate-800 lg:block">
              <RightPanel
                activeTab={rightTab}
                onChangeTab={setRightTab}
                moves={moves}
                activePly={activePly}
                onSelectPly={setActivePly}
                onShowMoveArrow={(from, to) =>
                  setArrows([
                    { from, to, color: 'rgba(16, 185, 129, 0.9)' },
                  ])
                }
                evaluation={evaluation}
                engineStatus={engineStatus}
                positionStats={effectiveStats}
                openingName={selectedOpening.name}
                cases={cases}
                activeCaseId={activeCase?.id ?? null}
                caseStatuses={progress.caseStatuses[selectedOpening.id] ?? {}}
                isLoadingCases={isLoadingCases}
                onSelectCase={(c) =>
                  startCaseSession(
                    selectedOpening,
                    c,
                    'learn',
                    learningSide,
                    true
                  )
                }
                onPracticeCase={(c) =>
                  startCaseSession(
                    selectedOpening,
                    c,
                    'practice',
                    learningSide,
                    true
                  )
                }
                onStartMixedPractice={handleStartMixedPractice}
              />
            </div>
          )}
        </main>
      )}

      {/* Mobile Opening List Slide-over */}
      {mobileOpeningsOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setMobileOpeningsOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] border-r border-slate-800 shadow-2xl">
            <OpeningListPanel
              openings={ALL_OPENINGS}
              selectedOpeningId={selectedOpening.id}
              favorites={progress.favorites}
              progressByOpening={progress.openings}
              onSelectOpening={handleSelectOpening}
              onToggleFavorite={handleToggleFavorite}
              onCloseMobile={() => setMobileOpeningsOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <OnboardingModal
        isOpen={onboardingOpen}
        settings={settings}
        starterPicks={ALL_OPENINGS.filter((o) =>
          ['italian-game', 'london-system', 'caro-kann', 'queens-gambit'].includes(
            o.id
          )
        )}
        onComplete={(updated, chosen) => {
          setSettings(updated);
          setOnboardingOpen(false);
          handleSelectOpening(chosen);
        }}
        onOpenPieceTutorial={() => setPieceTutorialOpen(true)}
      />

      <PieceTutorialModal
        isOpen={pieceTutorialOpen}
        onClose={() => setPieceTutorialOpen(false)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onUpdateSettings={setSettings}
        onRerunOnboarding={() => setOnboardingOpen(true)}
        onOpenPieceTutorial={() => setPieceTutorialOpen(true)}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
