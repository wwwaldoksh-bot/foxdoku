import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  CoordsGridIcon,
  FoxIcon,
  HeartIcon,
  LightbulbIcon,
  SettingsIcon,
  TrashIcon,
  UndoIcon,
} from '../components/Icons';
import { InputMode, PuzzleBoard } from '../components/PuzzleBoard';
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
import { formatDuration, PlayerProgress, SavedGameSession } from '../storage/progress';
import { AppTheme, COLOR_BLIND_SYMBOLS } from '../theme/themes';
import { playSound, triggerHaptic } from '../utils/feedback';

type ViolatedRule = 'color' | 'line' | 'touch' | null;

type GameScreenProps = {
  puzzle: PuzzleData;
  progress: PlayerProgress;
  theme: AppTheme;
  onBackHome: () => void;
  onNextPuzzle: () => void;
  onSaveSession: (session: SavedGameSession | null) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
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
  onToggleMusic,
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

  const soundOn = progress.settings.soundEnabled;
  const hapticsOn = progress.settings.hapticsEnabled;
  const autoXOn = progress.settings.autoX;
  const foxSkin = progress.settings.foxSkin;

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
    setFocusedRegion(null);
    setViolatedRule(null);
    setActiveHint(null);
    setErrorCell(null);
    setLastPlacedFox(null);
    setStatusToast(null);
    setIsSolved(false);
    setShowVictory(false);
    setShowGameOver(false);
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

  // Auto-save whenever board, hearts, or every 5 seconds
  useEffect(() => {
    if (isSolved || showGameOver) return;
    persistCurrentSession();
  }, [board, hearts, isSolved, persistCurrentSession, showGameOver]);

  useEffect(() => {
    if (isSolved || showGameOver || showSettings) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next % 5 === 0) {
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
          return next;
        }
        if (mode === 'remove' && cur === 'x') {
          const next = cloneBoard(prev);
          next[row][col] = 'empty';
          playSound('erase', soundOn);
          triggerHaptic('light', hapticsOn);
          return next;
        }
        return prev;
      });
    },
    [hapticsOn, revealAroundCells, soundOn]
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

      if (totalFoxes === puzzle.size) {
        const allRevealed = Array.from({ length: puzzle.size }, () =>
          Array(puzzle.size).fill(true)
        );
        setRevealedMystery(allRevealed);
        setIsSolved(true);

        const meta = onPuzzleSolved(
          puzzle,
          elapsedRef.current,
          heartsRef.current,
          hintsUsedRef.current
        );
        onSaveSession(null);
        setVictoryMeta(meta);

        setTimeout(() => {
          playSound('win', soundOn);
          triggerHaptic('success', hapticsOn);
          setShowVictory(true);
        }, 650);
      }
    },
    [autoXOn, hapticsOn, onPuzzleSolved, puzzle, revealAroundCells, soundOn]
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
    setFocusedRegion(null);
    setViolatedRule(null);
    setActiveHint(null);
    setErrorCell(null);
    setLastPlacedFox(null);
    setShowGameOver(false);
    setShowVictory(false);
    setIsSolved(false);
    playSound('tap', soundOn);
  };

  const boardSizePx = Math.max(
    256,
    Math.min(winWidth - 28, winHeight - 380, 412)
  );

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
        scrollEnabled={winHeight < 680}
      >
        <View style={styles.wrapper}>
          {/* ROW 1: Header */}
          <View style={styles.topRow}>
            <Pressable
              style={({ pressed }) => [
                styles.circleBtn,
                { backgroundColor: theme.surface },
                pressed && styles.pressed,
              ]}
              onPress={onBackHome}
              accessibilityLabel="Back"
            >
              <BackIcon size={21} color={theme.ink} />
            </Pressable>

            <View style={styles.titleCenter}>
              <Text style={[styles.levelTitle, { color: theme.ink }]}>
                {puzzle.title}
              </Text>
              <Text style={[styles.timerSub, { color: theme.inkMuted }]}>
                {formatDuration(elapsedSec)}
              </Text>
            </View>

            <View style={styles.topRightGroup}>
              {history.length > 0 && !isSolved && (
                <Pressable
                  style={({ pressed }) => [
                    styles.circleBtn,
                    { backgroundColor: theme.surface },
                    pressed && styles.pressed,
                  ]}
                  onPress={handleUndo}
                  accessibilityLabel="Undo"
                >
                  <UndoIcon size={19} color={theme.ink} />
                </Pressable>
              )}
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
          </View>

          {/* ROW 2: Twin White Status Pills */}
          <View style={styles.pillsRow}>
            <View style={[styles.statusPill, { backgroundColor: theme.surface }]}>
              <FoxIcon size={24} skin={foxSkin} />
              <Text style={[styles.foxCountGreen, { color: theme.greenAccent }]}>
                {foxesPlaced}
                <Text style={{ color: theme.inkSoft, fontWeight: '700' }}>
                  /{puzzle.size}
                </Text>
              </Text>
            </View>

            <View style={[styles.statusPill, { backgroundColor: theme.surface }]}>
              {[0, 1, 2].map((i) => (
                <HeartIcon key={i} size={21} filled={i < hearts} />
              ))}
            </View>
          </View>

          {/* ROW 3: 3-Column Rules Strip (with live crimson flash on broken rule!) OR Active Hint Card */}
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
              <View
                style={[
                  styles.ruleCol,
                  violatedRule === 'color' && {
                    backgroundColor: theme.heartRedSoft,
                    borderRadius: 10,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.ruleColText,
                    {
                      color:
                        violatedRule === 'color'
                          ? theme.heartRed
                          : theme.inkSoft,
                    },
                  ]}
                >
                  1 Fox per{'\n'}color
                </Text>
              </View>
              <View
                style={[styles.ruleDivider, { backgroundColor: theme.border }]}
              />
              <View
                style={[
                  styles.ruleCol,
                  violatedRule === 'line' && {
                    backgroundColor: theme.heartRedSoft,
                    borderRadius: 10,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.ruleColText,
                    {
                      color:
                        violatedRule === 'line' ? theme.heartRed : theme.inkSoft,
                    },
                  ]}
                >
                  1 Fox per{'\n'}column & row
                </Text>
              </View>
              <View
                style={[styles.ruleDivider, { backgroundColor: theme.border }]}
              />
              <View
                style={[
                  styles.ruleCol,
                  violatedRule === 'touch' && {
                    backgroundColor: theme.heartRedSoft,
                    borderRadius: 10,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.ruleColText,
                    {
                      color:
                        violatedRule === 'touch'
                          ? theme.heartRed
                          : theme.inkSoft,
                    },
                  ]}
                >
                  Foxes cannot{'\n'}touch
                </Text>
              </View>
            </Pressable>
          )}

          {/* ROW 4: Interactive Color Tracker Strip (Tap any color chip to highlight that territory!) */}
          <View style={styles.trackerRow}>
            {Array.from({ length: puzzle.size }, (_, reg) => {
              const isRegionSolved = solvedRegions.has(reg);
              const isFocused = focusedRegion === reg;
              const col = theme.tiles[reg % theme.tiles.length];
              return (
                <Pressable
                  key={reg}
                  onPress={() => {
                    playSound('tap', soundOn);
                    setFocusedRegion((prev) => (prev === reg ? null : reg));
                  }}
                  style={[
                    styles.trackerChip,
                    {
                      backgroundColor: col,
                      borderColor: isFocused ? theme.ink : 'transparent',
                      opacity: isRegionSolved ? 0.92 : 1,
                      transform: [{ scale: isFocused ? 1.15 : 1 }],
                    },
                  ]}
                >
                  {isRegionSolved ? (
                    <FoxIcon size={20} skin={foxSkin} />
                  ) : progress.settings.colorBlindMode ? (
                    <Text style={styles.trackerSym}>
                      {COLOR_BLIND_SYMBOLS[reg % COLOR_BLIND_SYMBOLS.length]}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* MAIN PUZZLE BOARD */}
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
              isSolved={isSolved}
              disabled={isSolved || showGameOver}
              onStartStroke={pushSnapshot}
              onMarkX={handleMarkX}
              onAttemptPlaceFox={handleAttemptPlaceFox}
            />
          </View>

          {/* BOTTOM ACTION DOCK: Exact 4 Circular Buttons */}
          <View style={styles.bottomDock}>
            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleClearManualXs}
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <TrashIcon size={25} color={theme.ink} />
              </View>
              <Text style={[styles.dockLabel, { color: theme.inkSoft }]}>Clear</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleLocateFox}
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <FoxIcon size={34} skin={foxSkin} winking />
                <View
                  style={[
                    styles.dockBadge,
                    {
                      backgroundColor: theme.badgeGreen,
                      borderColor: theme.surface,
                    },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>
                    {progress.hints.reveal > 0 ? progress.hints.reveal : '+'}
                  </Text>
                </View>
              </View>
              <Text style={[styles.dockLabel, { color: theme.inkSoft }]}>Locate</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={handleLightbulbHint}
            >
              <View style={[styles.dockCircle, { backgroundColor: theme.surface }]}>
                <LightbulbIcon size={31} />
                <View
                  style={[
                    styles.dockBadge,
                    {
                      backgroundColor: theme.badgeRed,
                      borderColor: theme.surface,
                    },
                  ]}
                >
                  <Text style={styles.dockBadgeText}>{progress.hints.lantern}</Text>
                </View>
              </View>
              <Text style={[styles.dockLabel, { color: theme.inkSoft }]}>Hint</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.dockItem, pressed && styles.pressed]}
              onPress={() => {
                playSound('tap', soundOn);
                triggerHaptic('light', hapticsOn);
                setShowCoordinates((prev) => !prev);
              }}
            >
              <View
                style={[
                  styles.dockCircle,
                  {
                    backgroundColor: showCoordinates
                      ? theme.foxOrange
                      : theme.surface,
                  },
                ]}
              >
                <CoordsGridIcon
                  size={25}
                  color={showCoordinates ? '#FFFFFF' : theme.ink}
                />
              </View>
              <Text style={[styles.dockLabel, { color: theme.inkSoft }]}>
                Coordinates
              </Text>
            </Pressable>
          </View>

          {/* Quick Tap Mode Pill */}
          <Pressable
            style={({ pressed }) => [
              styles.modeTogglePill,
              {
                backgroundColor:
                  inputMode === 'fox' ? theme.foxOrange : theme.surface,
              },
              pressed && styles.pressed,
            ]}
            onPress={() => {
              playSound('tap', soundOn);
              triggerHaptic('light', hapticsOn);
              setInputMode((m) => (m === 'classic' ? 'fox' : 'classic'));
            }}
          >
            <Text
              style={[
                styles.modeToggleText,
                { color: inputMode === 'fox' ? '#FFFFFF' : theme.inkSoft },
              ]}
            >
              {inputMode === 'fox'
                ? '🦊 1-Tap Fox Mode ON (Tap to switch)'
                : '✕ Tap for X • Double-Tap for 🦊  |  Switch to 1-Tap 🦊'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <SettingsModal
        visible={showSettings}
        theme={theme}
        foxSkin={foxSkin}
        soundEnabled={soundOn}
        musicEnabled={progress.settings.musicEnabled}
        autoX={autoXOn}
        crosshairHighlight={progress.settings.crosshairHighlight}
        colorBlindMode={progress.settings.colorBlindMode}
        inputMode={inputMode}
        onToggleSound={onToggleSound}
        onToggleMusic={onToggleMusic}
        onToggleAutoX={onToggleAutoX}
        onToggleCrosshair={onToggleCrosshair}
        onToggleColorBlind={onToggleColorBlind}
        onToggleInputMode={() =>
          setInputMode((m) => (m === 'classic' ? 'fox' : 'classic'))
        }
        onOpenThemes={onOpenThemes}
        onOpenHowToPlay={onOpenHelp}
        onRestart={handleRestart}
        onClose={() => setShowSettings(false)}
      />

      <VictoryModal
        visible={showVictory}
        puzzle={puzzle}
        elapsedSec={elapsedSec}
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
    paddingHorizontal: 16,
    paddingTop: 10,
    alignItems: 'center',
  },
  wrapper: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  topRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  titleCenter: {
    alignItems: 'center',
    flex: 1,
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  timerSub: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 12,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 6.5,
    borderRadius: 999,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  foxCountGreen: {
    fontSize: 16,
    fontWeight: '900',
  },
  rulesStrip: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 6,
    marginBottom: 10,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  ruleCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  ruleColText: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  ruleDivider: {
    width: 1,
    height: 24,
  },
  trackerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 12,
  },
  trackerChip: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  trackerSym: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '900',
  },
  toastCard: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 10,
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
    marginBottom: 10,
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
    marginBottom: 18,
  },
  bottomDock: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingHorizontal: 4,
  },
  dockItem: {
    alignItems: 'center',
    gap: 6,
  },
  dockCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.11,
    shadowRadius: 14,
    elevation: 4,
  },
  dockBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
  },
  dockBadgeText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  dockLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  modeTogglePill: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  modeToggleText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
