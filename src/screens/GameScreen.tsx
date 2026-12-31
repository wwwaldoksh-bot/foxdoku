import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfettiBurst } from '../components/ConfettiBurst';
import {
  BackIcon,
  FoxIcon,
  FoxSilhouetteIcon,
  GlossyUndoIcon,
  LightbulbIcon,
  RuleMiniDiagram,
  SettingsIcon,
  SweepCritterIcon,
  TreatLifeIcon,
} from '../components/Icons';
import { InputMode, PuzzleBoard, TilePopEvent } from '../components/PuzzleBoard';
import { GameOverModal, VictoryModal } from '../components/ResultModal';
import { SettingsModal } from '../components/SettingsModal';
import { AchievementDef } from '../engine/achievements';
import {
  cellsTouch,
  findLogicalHint,
  getAutoXCells,
  pickRevealFox,
} from '../engine/solver';
import {
  BoardSnapshot,
  CellCoord,
  CellMark,
  HintAction,
  PuzzleData,
} from '../engine/types';
import { PlayerProgress, SavedGameSession } from '../storage/progress';
import { CHALLENGE_LINES, pickFromSeed } from '../data/quotes';
import { AppTheme, COLOR_BLIND_SYMBOLS } from '../theme/themes';
import {
  pickPraiseCallout,
  playSound,
  PraiseCallout,
  preloadSounds,
  speakPraise,
  triggerHaptic,
} from '../utils/feedback';

type ViolatedRule = 'color' | 'line' | 'touch' | null;

type GameScreenProps = {
  puzzle: PuzzleData;
  progress: PlayerProgress;
  theme: AppTheme;
  onBackHome: () => void;
  onNextPuzzle: () => void;
  onSaveSession: (session: SavedGameSession | null) => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onToggleAutoX: () => void;
  onToggleCrosshair: () => void;
  onToggleColorBlind: () => void;
  onOpenThemes: () => void;
  onOpenHelp: () => void;
  onConsumeHint: (kind: 'lantern' | 'sweep' | 'reveal') => void;
  onPuzzleSolved: (
    puzzle: PuzzleData,
    elapsedSec: number,
    heartsRemaining: number,
    hintsUsed: number
  ) => {
    isNewBest: boolean;
    earnedBonusHint: boolean;
    newAchievements: AchievementDef[];
  };
};

const ORTHO_DIRS: readonly [number, number][] = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const THEME_CONFETTI: Record<string, readonly string[]> = {
  autumn: ['🍁', '🍂', '✨', '⭐', '🦊'],
  night: ['✨', '🌟', '🌙', '💫', '🦊'],
  winter: ['❄️', '✨', '⭐', '💎', '🦊'],
  sakura: ['🌸', '🌺', '✨', '⭐', '🦊'],
};

function createEmptyBoard(size: number): CellMark[][] {
  return Array.from({ length: size }, () => Array(size).fill('empty'));
}
function createInitialRevealed(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array(size).fill(false));
}
function cloneBoard(board: CellMark[][]): CellMark[][] {
  return board.map((row) => [...row]);
}
function cloneMask(mask: boolean[][]): boolean[][] {
  return mask.map((row) => [...row]);
}

function diagnoseViolation(
  puzzle: PuzzleData,
  board: CellMark[][],
  row: number,
  col: number
): { rule: ViolatedRule; reason: string } {
  const reg = puzzle.regions[row][col];
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (board[r][c] !== 'fox') continue;
      if (puzzle.regions[r][c] === reg) {
        return { rule: 'color', reason: 'That color already has a fox!' };
      }
      if (r === row || c === col) {
        return {
          rule: 'line',
          reason:
            r === row
              ? `Row ${row + 1} already has a fox!`
              : 'That column already has a fox!',
        };
      }
      if (cellsTouch({ row, col }, { row: r, col: c })) {
        return {
          rule: 'touch',
          reason: 'Foxes cannot touch—not even diagonally!',
        };
      }
    }
  }
  return {
    rule: null,
    reason: 'Not that square—check the remaining colors & rows!',
  };
}

export const GameScreen: React.FC<GameScreenProps> = ({
  puzzle,
  progress,
  theme,
  onBackHome,
  onNextPuzzle,
  onSaveSession,
  onToggleSound,
  onToggleVoice,
  onToggleMusic,
  onToggleHaptics,
  onToggleAutoX,
  onToggleCrosshair,
  onToggleColorBlind,
  onOpenThemes,
  onOpenHelp,
  onConsumeHint,
  onPuzzleSolved,
}) => {
  const insets = useSafeAreaInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  const matchingSaved =
    progress.savedSession && progress.savedSession.puzzleId === puzzle.id
      ? progress.savedSession
      : null;

  const [board, setBoard] = useState<CellMark[][]>(() =>
    matchingSaved ? cloneBoard(matchingSaved.board) : createEmptyBoard(puzzle.size)
  );
  const [revealedMystery, setRevealedMystery] = useState<boolean[][]>(() =>
    matchingSaved
      ? cloneMask(matchingSaved.revealedMystery)
      : createInitialRevealed(puzzle.size)
  );
  const [history, setHistory] = useState<BoardSnapshot[]>([]);
  const [hearts, setHearts] = useState(() => matchingSaved?.hearts ?? 3);
  const [elapsedSec, setElapsedSec] = useState(() => matchingSaved?.elapsedSec ?? 0);
  const [hintsUsed, setHintsUsed] = useState(() => matchingSaved?.hintsUsed ?? 0);
  const [score, setScore] = useState(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [scoreGreenFlash, setScoreGreenFlash] = useState(false);
  const scorePulseAnim = useRef(new Animated.Value(1)).current;
  const displayScoreRef = useRef(0);
  const [foxTimestamps, setFoxTimestamps] = useState<number[]>([]);
  const [tilePop, setTilePop] = useState<TilePopEvent | null>(null);
  const tilePopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [celebrateCells, setCelebrateCells] = useState<Set<string> | null>(null);
  const celebrateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebratedLinesRef = useRef<Set<string>>(new Set());
  const [perfectBanner, setPerfectBanner] = useState(false);
  const [halfwayBanner, setHalfwayBanner] = useState(false);
  const halfwayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>('classic');
  const [showCoordinates, setShowCoordinates] = useState(false);
  const [focusedRegion, setFocusedRegion] = useState<number | null>(null);
  const [violatedRule, setViolatedRule] = useState<ViolatedRule>(null);
  const [activeHint, setActiveHint] = useState<HintAction | null>(null);
  const [errorCell, setErrorCell] = useState<CellCoord | null>(null);
  const [lastPlacedFox, setLastPlacedFox] = useState<CellCoord | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isSolved, setIsSolved] = useState(false);
  const [victoryMeta, setVictoryMeta] = useState<{
    isNewBest: boolean;
    earnedBonusHint: boolean;
    newAchievements: AchievementDef[];
  }>({
    isNewBest: false,
    earnedBonusHint: false,
    newAchievements: [],
  });
  const [showVictory, setShowVictory] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [introBanner, setIntroBanner] = useState<'challenge' | 'streak' | null>(null);
  const [praiseCallout, setPraiseCallout] = useState<PraiseCallout | null>(null);
  const praiseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const praiseScale = useRef(new Animated.Value(0.6)).current;
  const praiseOpacity = useRef(new Animated.Value(0)).current;
  const praiseLift = useRef(new Animated.Value(8)).current;
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const soundOn = progress.settings.soundEnabled;
  const voiceOn = progress.settings.voiceEnabled;
  const hapticsOn = progress.settings.hapticsEnabled;
  const autoXOn = progress.settings.autoX;
  const foxSkin = progress.settings.foxSkin;

  // Pre-warm native audio players once so every tap/swipe is zero-latency
  useEffect(() => {
    preloadSounds();
  }, []);

  // Smoothly roll displayed score upward while flashing vibrant emerald green (matching video 00:54-01:39!)
  useEffect(() => {
    if (score === 0) {
      displayScoreRef.current = 0;
      setDisplayScore(0);
      setScoreGreenFlash(false);
      return;
    }
    const startVal = displayScoreRef.current;
    const diff = score - startVal;
    if (diff <= 0) {
      displayScoreRef.current = score;
      setDisplayScore(score);
      return;
    }
    setScoreGreenFlash(true);
    scorePulseAnim.setValue(1.18);
    Animated.spring(scorePulseAnim, {
      toValue: 1,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();

    const steps = 14;
    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      const nextVal =
        frame >= steps ? score : Math.round(startVal + (diff * frame) / steps);
      displayScoreRef.current = nextVal;
      setDisplayScore(nextVal);
      if (frame >= steps) {
        clearInterval(interval);
        setTimeout(() => setScoreGreenFlash(false), 320);
      }
    }, 26);

    return () => clearInterval(interval);
  }, [score, scorePulseAnim]);

  const triggerPraise = useCallback(
    (foxesFound: number): PraiseCallout | null => {
      const callout = pickPraiseCallout(foxesFound, puzzle.size);
      if (!callout) return null;
      setPraiseCallout(callout);
      praiseScale.setValue(0.58);
      praiseOpacity.setValue(0);
      praiseLift.setValue(8);
      Animated.parallel([
        Animated.spring(praiseScale, {
          toValue: 1,
          friction: 5,
          tension: 190,
          useNativeDriver: true,
        }),
        Animated.timing(praiseOpacity, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(praiseLift, {
          toValue: -4,
          duration: 780,
          useNativeDriver: true,
        }),
      ]).start();

      if (praiseTimerRef.current) clearTimeout(praiseTimerRef.current);
      praiseTimerRef.current = setTimeout(() => {
        Animated.timing(praiseOpacity, {
          toValue: 0,
          duration: 210,
          useNativeDriver: true,
        }).start(() => setPraiseCallout(null));
      }, 820);

      setTimeout(() => {
        speakPraise(callout.text, voiceOn);
      }, 140);

      return callout;
    },
    [praiseLift, praiseOpacity, praiseScale, puzzle.size, voiceOn]
  );

  const boardRef = useRef(board);
  boardRef.current = board;
  const revealedRef = useRef(revealedMystery);
  revealedRef.current = revealedMystery;
  const heartsRef = useRef(hearts);
  heartsRef.current = hearts;
  const elapsedRef = useRef(elapsedSec);
  elapsedRef.current = elapsedSec;
  const hintsUsedRef = useRef(hintsUsed);
  hintsUsedRef.current = hintsUsed;

  // Reset or restore whenever puzzle.id changes
  useEffect(() => {
    const saved =
      progress.savedSession && progress.savedSession.puzzleId === puzzle.id
        ? progress.savedSession
        : null;
    setBoard(saved ? cloneBoard(saved.board) : createEmptyBoard(puzzle.size));
    setRevealedMystery(
      saved ? cloneMask(saved.revealedMystery) : createInitialRevealed(puzzle.size)
    );
    setHistory([]);
    setHearts(saved?.hearts ?? 3);
    setElapsedSec(saved?.elapsedSec ?? 0);
    setHintsUsed(saved?.hintsUsed ?? 0);
    setScore(0);
    displayScoreRef.current = 0;
    setDisplayScore(0);
    setScoreGreenFlash(false);
    setFoxTimestamps([]);
    setTilePop(null);
    setCelebrateCells(null);
    celebratedLinesRef.current = new Set();
    setPerfectBanner(false);
    setHalfwayBanner(false);
    setFocusedRegion(null);
    setViolatedRule(null);
    setActiveHint(null);
    setErrorCell(null);
    setLastPlacedFox(null);
    setStatusToast(null);
    setIsSolved(false);
    setShowVictory(false);
    setShowGameOver(false);

    // Shimmering harp glissando as the diagonal wave tiles appear (matching video 00:22!)
    playSound('board_open', soundOn);

    // Show brief Challenge or Win Streak splash banner on fresh starts
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!saved) {
      const isHardChallenge =
        puzzle.mode === 'daily' ||
        puzzle.difficulty === 'hard' ||
        puzzle.difficulty === 'expert' ||
        puzzle.difficulty === 'master' ||
        puzzle.difficulty === 'grandmaster';
      if (isHardChallenge) {
        setIntroBanner('challenge');
        timer = setTimeout(() => setIntroBanner(null), 2300);
      } else if (progress.dailyStreak >= 2) {
        setIntroBanner('streak');
        timer = setTimeout(() => setIntroBanner(null), 1700);
      } else {
        setIntroBanner(null);
      }
    } else {
      setIntroBanner(null);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.id, puzzle.size]);

  const persistCurrentSession = useCallback(() => {
    if (isSolved || showGameOver) return;
    let hasProgress = elapsedRef.current > 0;
    if (!hasProgress) {
      for (let r = 0; r < puzzle.size && !hasProgress; r++) {
        for (let c = 0; c < puzzle.size; c++) {
          if (boardRef.current[r]?.[c] !== 'empty') {
            hasProgress = true;
            break;
          }
        }
      }
    }
    if (!hasProgress) return;
    onSaveSession({
      puzzleId: puzzle.id,
      mode: puzzle.mode,
      levelNumber: puzzle.levelNumber,
      dailyDate: puzzle.dailyDate,
      difficulty: puzzle.difficulty,
      seed: puzzle.seed,
      hasMystery: puzzle.mysteryMask.some((r) => r.some(Boolean)),
      title: puzzle.title,
      size: puzzle.size,
      board: cloneBoard(boardRef.current),
      revealedMystery: cloneMask(revealedRef.current),
      hearts: heartsRef.current,
      elapsedSec: elapsedRef.current,
      hintsUsed: hintsUsedRef.current,
    });
  }, [isSolved, onSaveSession, puzzle, showGameOver]);

  // Debounced auto-save (900ms) so fast finger-swiping across tiles does ZERO disk writes mid-drag!
  useEffect(() => {
    if (isSolved || showGameOver) return;
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    saveDebounceRef.current = setTimeout(() => {
      persistCurrentSession();
    }, 900);
    return () => {
      if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    };
  }, [board, hearts, isSolved, persistCurrentSession, showGameOver]);

  const handleBackHomePress = useCallback(() => {
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    persistCurrentSession();
    onBackHome();
  }, [onBackHome, persistCurrentSession]);

  useEffect(() => {
    if (isSolved || showGameOver || showSettings) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next % 10 === 0) {
          elapsedRef.current = next;
          persistCurrentSession();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSolved, persistCurrentSession, showGameOver, showSettings]);

  const { foxesPlaced, solvedRegions } = useMemo(() => {
    let count = 0;
    const solved = new Set<number>();
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (board[r]?.[c] === 'fox') {
          count++;
          solved.add(puzzle.regions[r][c]);
        }
      }
    }
    return { foxesPlaced: count, solvedRegions: solved };
  }, [board, puzzle.regions, puzzle.size]);

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
  }, []);

  useEffect(() => {
    if (!statusToast) return;
    const t = setTimeout(() => setStatusToast(null), 2200);
    return () => clearTimeout(t);
  }, [statusToast]);

  const revealAroundCells = useCallback(
    (mask: boolean[][], coords: CellCoord[]) => {
      const n = puzzle.size;
      let changed = false;
      for (const { row, col } of coords) {
        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = row + dr;
          const nc = col + dc;
          if (
            nr >= 0 &&
            nr < n &&
            nc >= 0 &&
            nc < n &&
            puzzle.mysteryMask[nr][nc] &&
            !mask[nr][nc]
          ) {
            mask[nr][nc] = true;
            changed = true;
          }
        }
      }
      return changed;
    },
    [puzzle.mysteryMask, puzzle.size]
  );

  const pushSnapshot = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-29),
      {
        board: cloneBoard(boardRef.current),
        revealedMystery: cloneMask(revealedRef.current),
      },
    ]);
  }, []);

  const triggerLineThumbsUp = useCallback(
    (cells: string[], anchorRow: number, anchorCol: number) => {
      if (cells.length === 0) return;
      setCelebrateCells(new Set(cells));
      playSound('line_clear', soundOn);
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = setTimeout(() => setCelebrateCells(null), 500);

      // Show cheerful 🎓 smart-deduction sticker on crisp manual line completions (matching video 00:31/00:48/01:02!)
      setTilePop({
        row: anchorRow,
        col: anchorCol,
        scoreText: '',
        showClear: false,
        sticker: '🎓',
        key: Date.now(),
      });
      if (tilePopTimerRef.current) clearTimeout(tilePopTimerRef.current);
      tilePopTimerRef.current = setTimeout(() => setTilePop(null), 760);
    },
    [soundOn]
  );

  const handleMarkX = useCallback(
    (row: number, col: number, mode: 'add' | 'remove') => {
      setActiveHint(null);
      setBoard((prev) => {
        const cur = prev[row][col];
        if (mode === 'add' && cur === 'empty') {
          const next = cloneBoard(prev);
          next[row][col] = 'x';
          playSound('x', soundOn);
          triggerHaptic('light', hapticsOn);
          setRevealedMystery((prevMask) => {
            const nextMask = cloneMask(prevMask);
            return revealAroundCells(nextMask, [{ row, col }])
              ? nextMask
              : prevMask;
          });

          // Check if the player manually finished marking all X's in this row or column (video 00:45 / 01:11!)
          const n = puzzle.size;
          const celebList: string[] = [];
          const rowKey = `r-${row}`;
          if (!celebratedLinesRef.current.has(rowKey)) {
            let xCount = 0;
            for (let c = 0; c < n; c++) {
              if (next[row][c] === 'x' || next[row][c] === 'auto_x') xCount++;
            }
            if (xCount === n - 1) {
              celebratedLinesRef.current.add(rowKey);
              for (let c = 0; c < n; c++) {
                if (next[row][c] === 'x' || next[row][c] === 'auto_x') {
                  celebList.push(`${row},${c}`);
                }
              }
            }
          }
          const colKey = `c-${col}`;
          if (!celebratedLinesRef.current.has(colKey)) {
            let xCount = 0;
            for (let r = 0; r < n; r++) {
              if (next[r][col] === 'x' || next[r][col] === 'auto_x') xCount++;
            }
            if (xCount === n - 1) {
              celebratedLinesRef.current.add(colKey);
              for (let r = 0; r < n; r++) {
                if (next[r][col] === 'x' || next[r][col] === 'auto_x') {
                  celebList.push(`${r},${col}`);
                }
              }
            }
          }
          if (celebList.length > 0) {
            setTimeout(() => triggerLineThumbsUp(celebList, row, col), 40);
          }

          return next;
        }
        if (mode === 'remove' && cur === 'x') {
          const next = cloneBoard(prev);
          next[row][col] = 'empty';
          celebratedLinesRef.current.delete(`r-${row}`);
          celebratedLinesRef.current.delete(`c-${col}`);
          playSound('erase', soundOn);
          triggerHaptic('light', hapticsOn);
          return next;
        }
        return prev;
      });
    },
    [hapticsOn, puzzle.size, revealAroundCells, soundOn, triggerLineThumbsUp]
  );

  const commitValidFox = useCallback(
    (row: number, col: number) => {
      const nextBoard = cloneBoard(boardRef.current);
      const nextMask = cloneMask(revealedRef.current);

      nextBoard[row][col] = 'fox';
      const touched: CellCoord[] = [{ row, col }];

      if (autoXOn) {
        const autoCells = getAutoXCells(puzzle.size, puzzle.regions, row, col);
        for (const cell of autoCells) {
          if (
            nextBoard[cell.row][cell.col] === 'empty' ||
            nextBoard[cell.row][cell.col] === 'x'
          ) {
            nextBoard[cell.row][cell.col] = 'auto_x';
            touched.push(cell);
          }
        }
      }

      revealAroundCells(nextMask, touched);

      setBoard(nextBoard);
      setRevealedMystery(nextMask);
      setLastPlacedFox({ row, col });
      setFocusedRegion(null);
      setViolatedRule(null);
      setActiveHint(null);
      setHistory([]);

      playSound('fox', soundOn);
      triggerHaptic('medium', hapticsOn);

      let totalFoxes = 0;
      for (let r = 0; r < puzzle.size; r++) {
        for (let c = 0; c < puzzle.size; c++) {
          if (nextBoard[r][c] === 'fox') totalFoxes++;
        }
      }

      // Record exact timestamp for Victory "Foxes Placed" pace graph
      setFoxTimestamps((prev) => [...prev, Math.max(1, elapsedRef.current)]);

      // Incremental Meowdoku-style per-fox score pop (+1025, +1166, +1460...)
      const scoreDelta =
        850 + totalFoxes * 145 + Math.max(0, 180 - elapsedRef.current);
      setScore((prev) => prev + scoreDelta);

      const callout = triggerPraise(totalFoxes);

      // Show floating +Score, Clear! badge, and playful emoji sticker (🥳 on 2nd fox like video 01:01!)
      setTilePop({
        row,
        col,
        scoreText: `+${scoreDelta}`,
        showClear: true,
        sticker: callout ? callout.sticker : totalFoxes === 2 ? '🥳' : undefined,
        key: callout ? callout.id : Date.now(),
      });
      if (tilePopTimerRef.current) clearTimeout(tilePopTimerRef.current);
      tilePopTimerRef.current = setTimeout(() => setTilePop(null), 920);

      // 50% Complete! milestone badge at halfway point
      if (
        puzzle.size >= 5 &&
        totalFoxes === Math.ceil(puzzle.size / 2) &&
        totalFoxes < puzzle.size
      ) {
        setHalfwayBanner(true);
        if (halfwayTimerRef.current) clearTimeout(halfwayTimerRef.current);
        halfwayTimerRef.current = setTimeout(() => setHalfwayBanner(false), 1850);
      }

      if (totalFoxes === puzzle.size) {
        const allRevealed = Array.from({ length: puzzle.size }, () =>
          Array(puzzle.size).fill(true)
        );
        setRevealedMystery(allRevealed);
        setIsSolved(true);
        if (heartsRef.current === 3) {
          setPerfectBanner(true);
        }

        const meta = onPuzzleSolved(
          puzzle,
          elapsedRef.current,
          heartsRef.current,
          hintsUsedRef.current
        );
        onSaveSession(null);
        setVictoryMeta(meta);

        setTimeout(() => {
          setPerfectBanner(false);
          playSound('win', soundOn);
          triggerHaptic('success', hapticsOn);
          setShowVictory(true);
        }, 820);
      }
    },
    [
      autoXOn,
      hapticsOn,
      onPuzzleSolved,
      onSaveSession,
      puzzle,
      revealAroundCells,
      soundOn,
      triggerPraise,
    ]
  );

  const handleAttemptPlaceFox = useCallback(
    (row: number, col: number) => {
      if (isSolved || showGameOver) return;
      const cur = boardRef.current[row][col];
      if (cur === 'fox' || cur === 'auto_x') return;

      if (puzzle.solution[row] === col) {
        commitValidFox(row, col);
      } else {
        const diag = diagnoseViolation(puzzle, boardRef.current, row, col);
        const nextBoard = cloneBoard(boardRef.current);
        nextBoard[row][col] = 'empty';
        setBoard(nextBoard);
        setErrorCell({ row, col });
        setActiveHint(null);
        setViolatedRule(diag.rule);
        playSound('error', soundOn);
        triggerHaptic('error', hapticsOn);
        setTimeout(() => setErrorCell(null), 400);
        setTimeout(() => setViolatedRule(null), 1500);

        const nextHearts = Math.max(0, heartsRef.current - 1);
        setHearts(nextHearts);
        if (nextHearts === 0) {
          setTimeout(() => setShowGameOver(true), 320);
        } else if (!diag.rule) {
          showToast(diag.reason);
        }
      }
    },
    [commitValidFox, hapticsOn, isSolved, puzzle, showGameOver, showToast, soundOn]
  );

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(prev.board);
    setRevealedMystery(prev.revealedMystery);
    setActiveHint(null);
    playSound('erase', soundOn);
    triggerHaptic('light', hapticsOn);
  };

  const handleClearManualXs = () => {
    if (isSolved || showGameOver) return;
    let cleared = 0;
    const next = cloneBoard(boardRef.current);
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (next[r][c] === 'x') {
          next[r][c] = 'empty';
          cleared++;
        }
      }
    }
    if (cleared === 0) {
      showToast('No manual X marks to clear');
      return;
    }
    pushSnapshot();
    setBoard(next);
    setActiveHint(null);
    playSound('erase', soundOn);
    triggerHaptic('light', hapticsOn);
    showToast(`Cleared ${cleared} manual ${cleared === 1 ? 'mark' : 'marks'}`);
  };

  const handleLocateFox = () => {
    if (isSolved || showGameOver) return;
    if (progress.hints.reveal <= 0) {
      showToast('No Locate charges left — clear levels to earn more!');
      return;
    }
    const target = pickRevealFox(puzzle, boardRef.current);
    if (!target) return;
    setHintsUsed((h) => h + 1);
    onConsumeHint('reveal');
    commitValidFox(target.row, target.col);
  };

  const handleLightbulbHint = () => {
    if (isSolved || showGameOver) return;
    if (progress.hints.lantern <= 0) {
      showToast('No Hints left — earn +1 on flawless clears!');
      return;
    }
    const hint = findLogicalHint(puzzle, boardRef.current);
    setHintsUsed((h) => h + 1);
    setActiveHint(hint);
    onConsumeHint('lantern');
    playSound('hint', soundOn);
    triggerHaptic('light', hapticsOn);
  };

  const handleApplyActiveHint = () => {
    if (!activeHint) return;
    if (activeHint.type === 'place_fox' && activeHint.targetCells[0]) {
      commitValidFox(activeHint.targetCells[0].row, activeHint.targetCells[0].col);
    } else if (activeHint.type === 'eliminate_cells') {
      pushSnapshot();
      const next = cloneBoard(boardRef.current);
      const nextMask = cloneMask(revealedRef.current);
      for (const pt of activeHint.targetCells) {
        if (next[pt.row][pt.col] === 'empty') next[pt.row][pt.col] = 'x';
      }
      revealAroundCells(nextMask, activeHint.targetCells);
      setBoard(next);
      setRevealedMystery(nextMask);
      setActiveHint(null);
      playSound('x', soundOn);
    } else if (activeHint.type === 'fix_wrong_x' && activeHint.targetCells[0]) {
      pushSnapshot();
      const next = cloneBoard(boardRef.current);
      next[activeHint.targetCells[0].row][activeHint.targetCells[0].col] = 'empty';
      setBoard(next);
      setActiveHint(null);
      playSound('erase', soundOn);
    }
  };

  const handleRestart = () => {
    onSaveSession(null);
    setBoard(createEmptyBoard(puzzle.size));
    setRevealedMystery(createInitialRevealed(puzzle.size));
    setHistory([]);
    setHearts(3);
    setElapsedSec(0);
    setHintsUsed(0);
    setScore(0);
    displayScoreRef.current = 0;
    setDisplayScore(0);
    setScoreGreenFlash(false);
    setFoxTimestamps([]);
    setTilePop(null);
    setCelebrateCells(null);
    celebratedLinesRef.current = new Set();
    setPerfectBanner(false);
    setHalfwayBanner(false);
    setFocusedRegion(null);
    setViolatedRule(null);
    setActiveHint(null);
    setErrorCell(null);
    setLastPlacedFox(null);
    setShowGameOver(false);
    setShowVictory(false);
    setIsSolved(false);
    playSound('board_open', soundOn);
  };

  const boardSizePx = Math.max(
    280,
    Math.min(winWidth - 16, winHeight - 295, 430)
  );

  // Sort tracker regions: solved foxes cleanly slide to the left (just like reference!)
  const orderedRegions = useMemo(() => {
    const all = Array.from({ length: puzzle.size }, (_, i) => i);
    return [
      ...all.filter((r) => solvedRegions.has(r)),
      ...all.filter((r) => !solvedRegions.has(r)),
    ];
  }, [puzzle.size, solvedRegions]);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      {/* Celebratory Maple Leaves / Snowflakes / Sakura Confetti on Victory */}
      <ConfettiBurst
        active={isSolved}
        symbols={THEME_CONFETTI[theme.id] ?? THEME_CONFETTI.autumn}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={winHeight < 660}
      >
        <View style={styles.wrapper}>
          {/* ROW 1: Exact Meowdoku 2-Column Clean Header (Level | Score) */}
          <View style={styles.topRow}>
            <Pressable
              style={({ pressed }) => [
                styles.circleBtn,
                { backgroundColor: theme.surface },
                pressed && styles.pressed,
              ]}
              onPress={handleBackHomePress}
              accessibilityLabel="Back"
            >
              <BackIcon size={21} color={theme.ink} />
            </Pressable>

            <View style={styles.statsHeaderCenter}>
              <View style={styles.statCol}>
                <Text style={[styles.statLabel, { color: theme.inkSoft }]}>
                  {puzzle.mode === 'daily' ? 'Daily' : 'Level'}
                </Text>
                <Text style={[styles.statVal, { color: theme.ink }]}>
                  {puzzle.mode === 'journey'
                    ? puzzle.levelNumber
                    : puzzle.mode === 'daily'
                    ? puzzle.title.replace('Daily • ', '')
                    : progress.currentLevel}
                </Text>
              </View>

              <View style={styles.statCol}>
                <Text style={[styles.statLabel, { color: theme.inkSoft }]}>Score</Text>
                <Animated.Text
                  style={[
                    styles.statVal,
                    {
                      color: scoreGreenFlash ? '#3BB82D' : '#E63B7A',
                      transform: [{ scale: scorePulseAnim }],
                    },
                  ]}
                >
                  {displayScore}
                </Animated.Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.circleBtn,
                { backgroundColor: theme.surface },
                pressed && styles.pressed,
              ]}
              onPress={() => {
                playSound('tap', soundOn);
                setShowSettings(true);
              }}
              accessibilityLabel="Settings"
            >
              <SettingsIcon size={21} color={theme.ink} />
            </Pressable>
          </View>

          {/* ROW 2: Single Centered 3-Treat Lives Pill (Exact Meowdoku Layout!) */}
          <View style={styles.pillsRow}>
            <View style={[styles.statusPill, { backgroundColor: theme.surface }]}>
              {[0, 1, 2].map((i) => (
                <TreatLifeIcon key={i} size={24} filled={i < hearts} />
              ))}
            </View>
          </View>

          {/* ROW 3: 3-Column Visual Diagram Rules Strip OR Active Hint Card */}
          {activeHint ? (
            <View
              style={[
                styles.hintCard,
                { backgroundColor: theme.goldSoft, borderColor: theme.gold },
              ]}
            >
              <View style={styles.hintHeader}>
                <View style={styles.hintTitleWrap}>
                  <LightbulbIcon size={18} />
                  <Text style={[styles.hintTitle, { color: theme.ink }]}>
                    {activeHint.ruleTitle}
                  </Text>
                </View>
                <View style={styles.hintActions}>
                  <Pressable
                    style={[
                      styles.hintApplyBtn,
                      { backgroundColor: theme.foxOrange },
                    ]}
                    onPress={handleApplyActiveHint}
                  >
                    <Text style={styles.hintApplyText}>Apply</Text>
                  </Pressable>
                  <Pressable
                    style={styles.hintCloseBtn}
                    onPress={() => setActiveHint(null)}
                  >
                    <Text style={[styles.hintCloseText, { color: theme.ink }]}>
                      ✕
                    </Text>
                  </Pressable>
                </View>
              </View>
              <Text style={[styles.hintBody, { color: theme.inkSoft }]}>
                {activeHint.explanation}
              </Text>
            </View>
          ) : statusToast ? (
            <View style={[styles.toastCard, { backgroundColor: theme.ink }]}>
              <Text style={[styles.toastText, { color: theme.surface }]}>
                {statusToast}
              </Text>
            </View>
          ) : (
            <Pressable
              style={[styles.rulesStrip, { backgroundColor: theme.surface }]}
              onPress={() => {
                playSound('tap', soundOn);
                onOpenHelp();
              }}
            >
              {(
                [
                  { key: 'color', label: '1 Fox per\ncolor' },
                  { key: 'line', label: '1 Fox per\ncolumn and row' },
                  { key: 'touch', label: 'Foxes cannot\ntouch' },
                ] as const
              ).map((item) => {
                const isBroken = violatedRule === item.key;
                return (
                  <View
                    key={item.key}
                    style={[
                      styles.ruleBox,
                      {
                        backgroundColor: isBroken
                          ? theme.heartRedSoft
                          : theme.bg,
                      },
                    ]}
                  >
                    <RuleMiniDiagram kind={item.key} size={30} />
                    <Text
                      style={[
                        styles.ruleColText,
                        { color: isBroken ? theme.heartRed : theme.ink },
                      ]}
                      numberOfLines={3}
                    >
                      {item.label}
                    </Text>
                  </View>
                );
              })}
            </Pressable>
          )}

          {/* ATTACHED NOTCHED FOX-SILHOUETTE TRACKER TAB + MAIN BOARD */}
          <View style={[styles.boardAssembly, { marginTop: 10 }]}>
            {/* Announcer Praise Bubble Letters (no box!) & 50% Complete! — cleanly ABOVE notched tab */}
            {praiseCallout && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.praiseAboveTabWrap,
                  {
                    opacity: praiseOpacity,
                    transform: [
                      { translateY: praiseLift },
                      { scale: praiseScale },
                    ],
                  },
                ]}
              >
                <Text
                  style={[
                    styles.praiseBubbleText,
                    { color: praiseCallout.color },
                  ]}
                >
                  {praiseCallout.text}
                </Text>
              </Animated.View>
            )}

            {halfwayBanner && !praiseCallout && (
              <View pointerEvents="none" style={styles.halfwayBadgeWrap}>
                <View style={styles.halfwayBadge}>
                  <FoxIcon size={22} skin={foxSkin} />
                  <FoxIcon size={22} skin={foxSkin} winking />
                  <Text style={styles.halfwayBadgeText}>50% Complete!</Text>
                </View>
              </View>
            )}

            <View
              style={[
                styles.notchedTab,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.boardCardBorder,
                },
              ]}
            >
              {orderedRegions.map((reg) => {
                const isRegionSolved = solvedRegions.has(reg);
                const isFocused = focusedRegion === reg;
                const col = theme.tiles[reg % theme.tiles.length];
                const iconSize = puzzle.size >= 9 ? 24 : 27;
                return (
                  <Pressable
                    key={reg}
                    onPress={() => {
                      playSound('tap', soundOn);
                      setFocusedRegion((prev) => (prev === reg ? null : reg));
                    }}
                    style={[
                      styles.silhouetteBtn,
                      isFocused && {
                        transform: [{ scale: 1.2 }],
                      },
                    ]}
                  >
                    {isRegionSolved ? (
                      <View style={styles.solvedSilWrap}>
                        <FoxIcon size={iconSize + 2} skin={foxSkin} />
                        <View
                          style={[
                            styles.solvedColorDot,
                            { backgroundColor: col, borderColor: theme.surface },
                          ]}
                        />
                      </View>
                    ) : (
                      <View style={styles.silWrap}>
                        <FoxSilhouetteIcon size={iconSize} color={col} />
                        {progress.settings.colorBlindMode && (
                          <Text style={styles.silSymbol}>
                            {COLOR_BLIND_SYMBOLS[reg % COLOR_BLIND_SYMBOLS.length]}
                          </Text>
                        )}
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.boardWrap}>
              <PuzzleBoard
                puzzle={puzzle}
                board={board}
                revealedMystery={revealedMystery}
                boardSizePx={boardSizePx}
                theme={theme}
                foxSkin={foxSkin}
                colorBlindMode={progress.settings.colorBlindMode}
                crosshairHighlight={progress.settings.crosshairHighlight}
                focusedRegion={focusedRegion}
                inputMode={inputMode}
                showCoordinates={showCoordinates}
                activeHint={activeHint}
                errorCell={errorCell}
                lastPlacedFox={lastPlacedFox}
                tilePop={tilePop}
                celebrateCells={celebrateCells}
                perfectBanner={perfectBanner}
                isSolved={isSolved}
                disabled={isSolved || showGameOver}
                onStartStroke={pushSnapshot}
                onMarkX={handleMarkX}
                onAttemptPlaceFox={handleAttemptPlaceFox}
              />

              {/* Transient Challenge / Win Streak Banner (matching video 00:15!) */}
              {introBanner === 'challenge' && (
                <Pressable
                  style={styles.challengeOverlay}
                  onPress={() => setIntroBanner(null)}
                >
                  <Text style={styles.challengeTitle}>🎯 Challenge</Text>
                  <Text style={styles.challengeBody}>
                    {pickFromSeed(CHALLENGE_LINES, puzzle.seed)}
                  </Text>
                </Pressable>
              )}

              {introBanner === 'streak' && (
                <Pressable
                  style={styles.streakOverlay}
                  onPress={() => setIntroBanner(null)}
                >
                  <View style={styles.pawBadgeCircle}>
                    <Text style={styles.pawBadgeNum}>{progress.dailyStreak}</Text>
                  </View>
                  <Text style={styles.streakBannerText}>
                    <Text style={{ color: '#4ADE80' }}>{progress.dailyStreak}</Text>{' '}
                    Win Streak!
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* BOTTOM ACTION DOCK: Exact 4 Clean Meowdoku Circular Buttons (No text clutter, Pill Badges!) */}
          <View style={styles.bottomDock}>
            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleLocateFox}
              accessibilityLabel="Locate Fox"
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <FoxIcon size={40} skin={foxSkin} winking />
                <View
                  style={[
                    styles.dockBadge,
                    { backgroundColor: theme.badgeRed },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>
                    {progress.hints.reveal > 0 ? progress.hints.reveal : '+'}
                  </Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleLightbulbHint}
              accessibilityLabel="Hint"
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <LightbulbIcon size={36} />
                <View
                  style={[
                    styles.dockBadge,
                    { backgroundColor: theme.badgeRed },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>{progress.hints.lantern}</Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleClearManualXs}
              accessibilityLabel="Clear X"
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <SweepCritterIcon size={38} />
                <View
                  style={[
                    styles.dockBadge,
                    { backgroundColor: theme.badgeRed },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>{progress.hints.sweep}</Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleUndo}
              accessibilityLabel="Undo"
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <GlossyUndoIcon size={35} />
                <View
                  style={[
                    styles.dockBadge,
                    { backgroundColor: theme.badgeGreen },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>
                    {history.length > 0 ? history.length : '▶'}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <SettingsModal
        visible={showSettings}
        theme={theme}
        foxSkin={foxSkin}
        soundEnabled={soundOn}
        voiceEnabled={voiceOn}
        musicEnabled={progress.settings.musicEnabled}
        hapticsEnabled={hapticsOn}
        autoX={autoXOn}
        crosshairHighlight={progress.settings.crosshairHighlight}
        colorBlindMode={progress.settings.colorBlindMode}
        inputMode={inputMode}
        showCoordinates={showCoordinates}
        onToggleSound={onToggleSound}
        onToggleVoice={onToggleVoice}
        onToggleMusic={onToggleMusic}
        onToggleHaptics={onToggleHaptics}
        onToggleAutoX={onToggleAutoX}
        onToggleCrosshair={onToggleCrosshair}
        onToggleColorBlind={onToggleColorBlind}
        onToggleInputMode={() =>
          setInputMode((m) => (m === 'classic' ? 'fox' : 'classic'))
        }
        onToggleCoordinates={() => setShowCoordinates((prev) => !prev)}
        onOpenThemes={onOpenThemes}
        onOpenHowToPlay={onOpenHelp}
        onRestart={handleRestart}
        onClose={() => setShowSettings(false)}
      />

      <VictoryModal
        visible={showVictory}
        puzzle={puzzle}
        elapsedSec={elapsedSec}
        score={score}
        foxTimestamps={foxTimestamps}
        heartsRemaining={hearts}
        dailyStreak={progress.dailyStreak}
        hintsUsed={hintsUsed}
        isNewBest={victoryMeta.isNewBest}
        earnedBonusHint={victoryMeta.earnedBonusHint}
        newAchievements={victoryMeta.newAchievements}
        onNext={onNextPuzzle}
        onHome={onBackHome}
      />

      <GameOverModal
        visible={showGameOver}
        puzzleTitle={puzzle.title}
        onSecondChance={() => {
          setHearts(1);
          setShowGameOver(false);
          playSound('hint', soundOn);
        }}
        onRetry={handleRestart}
        onHome={onBackHome}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 10,
    paddingTop: 8,
    alignItems: 'center',
  },
  wrapper: {
    width: '100%',
    maxWidth: 446,
    alignItems: 'center',
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  statsHeaderCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 36,
    paddingHorizontal: 8,
  },
  statCol: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  statVal: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  rulesStrip: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
    borderRadius: 16,
    padding: 6,
    marginBottom: 8,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  ruleBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 11,
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  ruleColText: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12.5,
  },
  boardAssembly: {
    alignItems: 'center',
    width: '100%',
  },
  notchedTab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    gap: 2.5,
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 6,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderWidth: 1,
    borderBottomWidth: 0,
    marginBottom: -2,
    zIndex: 2,
  },
  silhouetteBtn: {
    padding: 0.5,
  },
  silWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  silSymbol: {
    position: 'absolute',
    color: 'rgba(255,255,255,0.92)',
    fontSize: 9,
    fontWeight: '900',
    top: 7,
  },
  solvedSilWrap: {
    position: 'relative',
  },
  solvedColorDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  challengeOverlay: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: '34%',
    backgroundColor: 'rgba(34, 22, 16, 0.84)',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
    zIndex: 10,
  },
  challengeTitle: {
    color: '#F59E0B',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 6,
  },
  challengeBody: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
  },
  streakOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(30, 20, 16, 0.62)',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  pawBadgeCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#F58529',
    borderWidth: 4,
    borderColor: '#FFD65A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  pawBadgeNum: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
  },
  streakBannerText: {
    color: '#FDE68A',
    fontSize: 22,
    fontWeight: '900',
  },
  praiseAboveTabWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -36,
    alignItems: 'center',
    zIndex: 20,
  },
  praiseBubbleText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.4,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  halfwayBadgeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -30,
    alignItems: 'center',
    zIndex: 19,
  },
  halfwayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  halfwayBadgeText: {
    color: '#F59E0B',
    fontSize: 18,
    fontWeight: '900',
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  toastCard: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 8,
    alignItems: 'center',
  },
  toastText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  hintCard: {
    width: '100%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  hintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  hintTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hintTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  hintActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hintApplyBtn: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 10,
  },
  hintApplyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  hintCloseBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(92,58,40,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintCloseText: {
    fontSize: 11,
    fontWeight: '800',
  },
  hintBody: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  boardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  bottomDock: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  dockItem: {
    alignItems: 'center',
  },
  dockCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  dockBadge: {
    position: 'absolute',
    top: -4,
    right: -7,
    minWidth: 32,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  dockBadgeText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
