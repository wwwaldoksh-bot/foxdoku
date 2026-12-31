import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CellCoord, CellMark, HintAction, PuzzleData } from '../engine/types';
import { AppTheme, COLOR_BLIND_SYMBOLS, FoxSkinId } from '../theme/themes';
import { FoxIcon, TileXMark } from './Icons';

export type InputMode = 'classic' | 'fox';

export type TilePopEvent = {
  row: number;
  col: number;
  scoreText: string;
  showClear: boolean;
  sticker?: string;
  key: number;
};

type PuzzleBoardProps = {
  puzzle: PuzzleData;
  board: CellMark[][];
  revealedMystery: boolean[][];
  boardSizePx: number;
  theme: AppTheme;
  foxSkin: FoxSkinId;
  colorBlindMode: boolean;
  crosshairHighlight: boolean;
  focusedRegion: number | null;
  inputMode: InputMode;
  showCoordinates: boolean;
  activeHint: HintAction | null;
  errorCell: CellCoord | null;
  lastPlacedFox: CellCoord | null;
  tilePop?: TilePopEvent | null;
  celebrateCells?: Set<string> | null;
  perfectBanner?: boolean;
  isSolved: boolean;
  disabled: boolean;
  onStartStroke: () => void;
  onMarkX: (row: number, col: number, mode: 'add' | 'remove') => void;
  onAttemptPlaceFox: (row: number, col: number) => void;
};

type BoardCellProps = {
  puzzleId: string;
  waveIndex: number;
  cellSize: number;
  tileRadius: number;
  mark: CellMark;
  bgColor: string;
  foxSkin: FoxSkinId;
  eyeExpr: 'open' | 'blink' | 'wink';
  patternSymbol: string | null;
  isDimmed: boolean;
  isFocused: boolean;
  isCrosshair: boolean;
  isMysteryHidden: boolean;
  isError: boolean;
  isCelebrating: boolean;
  isHintTarget: boolean;
  isHintContext: boolean;
  isSolved: boolean;
  errorFlashColor: string;
  mysteryBgColor: string;
};

const BoardCell: React.FC<BoardCellProps> = React.memo(
  ({
    puzzleId,
    waveIndex,
    cellSize,
    tileRadius,
    mark,
    bgColor,
    foxSkin,
    eyeExpr,
    patternSymbol,
    isDimmed,
    isFocused,
    isCrosshair,
    isMysteryHidden,
    isError,
    isCelebrating,
    isHintTarget,
    isHintContext,
    isSolved,
    errorFlashColor,
    mysteryBgColor,
  }) => {
    const enterAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const wasFoxRef = useRef(mark === 'fox');
    const shakeAnim = useRef(new Animated.Value(0)).current;

    // Diagonal wave entrance whenever a new puzzle opens
    useEffect(() => {
      enterAnim.setValue(0);
      const anim = Animated.sequence([
        Animated.delay(Math.min(360, waveIndex * 20)),
        Animated.spring(enterAnim, {
          toValue: 1,
          friction: 7,
          tension: 170,
          useNativeDriver: true,
        }),
      ]);
      anim.start();
      return () => anim.stop();
    }, [puzzleId, waveIndex, enterAnim]);

    useEffect(() => {
      // Animate entrance ONCE when transitioning into a fox; stay rock-solid afterwards
      if (mark === 'fox' && !wasFoxRef.current) {
        scaleAnim.setValue(0.32);
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 190,
          useNativeDriver: true,
        }).start();
      } else if (mark !== 'fox') {
        scaleAnim.setValue(1);
      }
      wasFoxRef.current = mark === 'fox';
    }, [mark, scaleAnim]);

    useEffect(() => {
      if (isError) {
        shakeAnim.setValue(0);
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: -6, duration: 45, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 6, duration: 45, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -4, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 4, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 35, useNativeDriver: true }),
        ]).start();
      }
    }, [isError, shakeAnim]);

    const foxSize = Math.max(22, Math.floor(cellSize * 0.8));
    const xSize = Math.max(14, Math.floor(cellSize * 0.52));
    const enterScale = enterAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.68, 1],
    });

    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.cell,
          {
            width: cellSize,
            height: cellSize,
            borderRadius: tileRadius,
            backgroundColor: isError
              ? errorFlashColor
              : isMysteryHidden
                ? mysteryBgColor
                : bgColor,
            opacity: isDimmed ? 0.38 : enterAnim,
            transform: [{ translateX: shakeAnim }, { scale: enterScale }],
          },
        ]}
      >
        {/* Subtle Row/Column Crosshair Sheen (no auto-X!) */}
        {isCrosshair && !isFocused && (
          <View
            style={[
              styles.crosshairOverlay,
              { borderRadius: tileRadius },
            ]}
          />
        )}

        {/* Subtle region focus border */}
        {isFocused && (
          <View
            style={[
              styles.focusRing,
              { borderRadius: tileRadius },
            ]}
          />
        )}

        {/* Color-Blind Corner Pattern Symbol */}
        {patternSymbol && !isMysteryHidden && (
          <Text
            style={[
              styles.patternSymbol,
              { fontSize: Math.max(8, Math.floor(cellSize * 0.2)) },
            ]}
          >
            {patternSymbol}
          </Text>
        )}

        {/* Hint Highlight Rings */}
        {isHintContext && !isHintTarget && (
          <View style={[styles.hintContextOverlay, { borderRadius: tileRadius }]} />
        )}
        {isHintTarget && (
          <View style={[styles.hintTargetOverlay, { borderRadius: tileRadius }]} />
        )}

        {/* Mystery '?' glyph */}
        {isMysteryHidden && mark === 'empty' && !isError && (
          <Text
            style={[
              styles.mysteryText,
              { fontSize: Math.max(15, Math.floor(cellSize * 0.46)) },
            ]}
          >
            ?
          </Text>
        )}

        {/* Cracked Heart Flash on Wrong Placement (reverts to empty — zero Auto-X!) */}
        {isError && (
          <Text style={{ fontSize: Math.max(18, Math.floor(cellSize * 0.56)) }}>
            💔
          </Text>
        )}

        {/* Pure-White Rounded-Cap X Marks (or brief crisp 👍 flash when player completes a line!) */}
        {!isError && (mark === 'x' || mark === 'auto_x') && (
          isCelebrating ? (
            <Text style={{ fontSize: Math.max(16, Math.floor(cellSize * 0.54)) }}>
              👍
            </Text>
          ) : (
            <TileXMark size={xSize} manual={mark === 'x'} />
          )
        )}

        {/* Stationary Fox Piece — only its eyes naturally blink or wink! */}
        {mark === 'fox' && (
          <Animated.View
            style={[
              styles.foxWrap,
              isSolved && styles.foxSolvedGlow,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <FoxIcon
              size={foxSize}
              skin={foxSkin}
              golden={isSolved}
              blinking={eyeExpr === 'blink' && !isSolved}
              winking={eyeExpr === 'wink' && !isSolved}
            />
          </Animated.View>
        )}
      </Animated.View>
    );
  }
);

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  puzzle,
  board,
  revealedMystery,
  boardSizePx,
  theme,
  foxSkin,
  colorBlindMode,
  crosshairHighlight,
  focusedRegion,
  inputMode,
  showCoordinates,
  activeHint,
  errorCell,
  tilePop,
  celebrateCells,
  perfectBanner,
  isSolved,
  disabled,
  onStartStroke,
  onMarkX,
  onAttemptPlaceFox,
}) => {
  const n = puzzle.size;
  const tileGap = n <= 6 ? 5 : n <= 8 ? 4 : 3;
  const tileRadius = n <= 6 ? 10 : n <= 8 ? 8 : 6;
  const cardPadding = showCoordinates ? 8 : 11;
  const coordGutter = showCoordinates ? 18 : 0;

  const availableGrid = boardSizePx - cardPadding * 2 - coordGutter;
  const cellSize = Math.floor((availableGrid - tileGap * (n - 1)) / n);
  const gridPx = cellSize * n + tileGap * (n - 1);

  const popRise = useRef(new Animated.Value(0)).current;
  const popOpacity = useRef(new Animated.Value(0)).current;
  const popScale = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    if (!tilePop) return;
    popRise.setValue(6);
    popOpacity.setValue(0);
    popScale.setValue(0.65);
    Animated.parallel([
      Animated.spring(popScale, {
        toValue: 1,
        friction: 5,
        tension: 190,
        useNativeDriver: true,
      }),
      Animated.timing(popOpacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(popRise, {
        toValue: -26,
        duration: 850,
        useNativeDriver: true,
      }),
    ]).start();
  }, [tilePop, popOpacity, popRise, popScale]);

  const [activeCell, setActiveCell] = useState<CellCoord | null>(null);
  const activeCellRef = useRef<CellCoord | null>(null);
  useEffect(() => {
    activeCellRef.current = null;
    setActiveCell(null);
  }, [puzzle.id, isSolved]);

  // Subtle eye-only blink / playful wink cycle while the fox body stays 100% still
  const [eyeEvent, setEyeEvent] = useState<{
    row: number;
    kind: 'blink' | 'wink';
  } | null>(null);
  useEffect(() => {
    if (isSolved) {
      setEyeEvent(null);
      return;
    }
    let resetTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      const r = Math.floor(Math.random() * n);
      const kind: 'blink' | 'wink' = Math.random() < 0.38 ? 'wink' : 'blink';
      setEyeEvent({ row: r, kind });
      resetTimeout = setTimeout(
        () => setEyeEvent(null),
        kind === 'wink' ? 460 : 170
      );
    }, 3100);
    return () => {
      clearInterval(interval);
      if (resetTimeout) clearTimeout(resetTimeout);
    };
  }, [n, isSolved]);

  const gridRef = useRef<React.ComponentRef<typeof View>>(null);
  const gridRectRef = useRef<{ x: number; y: number; size: number }>({
    x: 0,
    y: 0,
    size: gridPx,
  });

  const latestRef = useRef({
    board,
    n,
    cellSize,
    tileGap,
    inputMode,
    crosshairHighlight,
    disabled,
    onStartStroke,
    onMarkX,
    onAttemptPlaceFox,
  });
  latestRef.current = {
    board,
    n,
    cellSize,
    tileGap,
    inputMode,
    crosshairHighlight,
    disabled,
    onStartStroke,
    onMarkX,
    onAttemptPlaceFox,
  };

  const dragModeRef = useRef<'add' | 'remove' | null>(null);
  const startCellRef = useRef<CellCoord | null>(null);
  const visitedCellsRef = useRef<Set<string>>(new Set());
  const hasDraggedRef = useRef(false);
  const lastTapRef = useRef<{
    row: number;
    col: number;
    time: number;
    eligibleForDoubleTap: boolean;
  } | null>(null);

  const updateGridRect = useCallback(() => {
    const node = gridRef.current as unknown as {
      getBoundingClientRect?: () => { left: number; top: number; width: number };
      measureInWindow?: (
        cb: (x: number, y: number, width: number, height: number) => void
      ) => void;
    } | null;
    if (!node) return;
    if (Platform.OS === 'web' && node.getBoundingClientRect) {
      const rect = node.getBoundingClientRect();
      gridRectRef.current = { x: rect.left, y: rect.top, size: rect.width };
      return;
    }
    node.measureInWindow?.((x, y, width) => {
      if (width > 0) gridRectRef.current = { x, y, size: width };
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(updateGridRect, 60);
    return () => clearTimeout(timer);
  }, [gridPx, n, showCoordinates, updateGridRect]);

  const coordFromEvent = useCallback(
    (evt: {
      nativeEvent: {
        pageX: number;
        pageY: number;
        locationX: number;
        locationY: number;
      };
    }): CellCoord | null => {
      const { n: gridN, cellSize: cSize, tileGap: gap } = latestRef.current;
      let relX: number;
      let relY: number;

      if (Platform.OS === 'web' && gridRef.current) {
        const domNode = gridRef.current as unknown as {
          getBoundingClientRect?: () => { left: number; top: number };
        };
        if (domNode.getBoundingClientRect) {
          const rect = domNode.getBoundingClientRect();
          relX = evt.nativeEvent.pageX - rect.left;
          relY = evt.nativeEvent.pageY - rect.top;
        } else {
          relX = evt.nativeEvent.locationX;
          relY = evt.nativeEvent.locationY;
        }
      } else if (gridRectRef.current.size > 0) {
        relX = evt.nativeEvent.pageX - gridRectRef.current.x;
        relY = evt.nativeEvent.pageY - gridRectRef.current.y;
      } else {
        relX = evt.nativeEvent.locationX;
        relY = evt.nativeEvent.locationY;
      }

      const step = cSize + gap;
      const col = Math.floor(relX / step);
      const row = Math.floor(relY / step);
      if (row < 0 || row >= gridN || col < 0 || col >= gridN) return null;
      return { row, col };
    },
    []
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !latestRef.current.disabled,
        onMoveShouldSetPanResponder: () => !latestRef.current.disabled,
        onPanResponderGrant: (evt) => {
          updateGridRect();
          if (latestRef.current.disabled) return;
          const cell = coordFromEvent(evt);
          if (!cell) return;
          if (
            latestRef.current.crosshairHighlight &&
            (activeCellRef.current?.row !== cell.row ||
              activeCellRef.current?.col !== cell.col)
          ) {
            activeCellRef.current = cell;
            setActiveCell(cell);
          }
          startCellRef.current = cell;
          visitedCellsRef.current = new Set([`${cell.row},${cell.col}`]);
          hasDraggedRef.current = false;
          const currentMark = latestRef.current.board[cell.row][cell.col];
          dragModeRef.current =
            currentMark === 'empty'
              ? 'add'
              : currentMark === 'x'
                ? 'remove'
                : null;
        },
        onPanResponderMove: (evt) => {
          if (latestRef.current.disabled) return;
          if (latestRef.current.inputMode === 'fox') return;
          const cell = coordFromEvent(evt);
          if (!cell || !startCellRef.current) return;
          if (
            latestRef.current.crosshairHighlight &&
            (activeCellRef.current?.row !== cell.row ||
              activeCellRef.current?.col !== cell.col)
          ) {
            activeCellRef.current = cell;
            setActiveCell(cell);
          }
          const key = `${cell.row},${cell.col}`;
          if (!visitedCellsRef.current.has(key)) {
            if (!hasDraggedRef.current) {
              hasDraggedRef.current = true;
              latestRef.current.onStartStroke();
              const start = startCellRef.current;
              if (dragModeRef.current) {
                latestRef.current.onMarkX(start.row, start.col, dragModeRef.current);
              }
            }
            visitedCellsRef.current.add(key);
            if (dragModeRef.current) {
              latestRef.current.onMarkX(cell.row, cell.col, dragModeRef.current);
            }
          }
        },
        onPanResponderRelease: () => {
          if (latestRef.current.disabled) return;
          const start = startCellRef.current;
          if (!start) return;
          if (hasDraggedRef.current) {
            startCellRef.current = null;
            dragModeRef.current = null;
            return;
          }
          const { row, col } = start;
          const currentMark = latestRef.current.board[row][col];
          const now = Date.now();
          const lastTap = lastTapRef.current;

          if (latestRef.current.inputMode === 'fox') {
            if (currentMark !== 'fox' && currentMark !== 'auto_x') {
              latestRef.current.onAttemptPlaceFox(row, col);
            }
            lastTapRef.current = null;
            startCellRef.current = null;
            return;
          }

          const isDoubleTap =
            lastTap !== null &&
            lastTap.row === row &&
            lastTap.col === col &&
            lastTap.eligibleForDoubleTap &&
            now - lastTap.time < 520;

          if (isDoubleTap) {
            lastTapRef.current = null;
            latestRef.current.onAttemptPlaceFox(row, col);
          } else if (currentMark === 'empty') {
            latestRef.current.onStartStroke();
            latestRef.current.onMarkX(row, col, 'add');
            lastTapRef.current = { row, col, time: now, eligibleForDoubleTap: true };
          } else if (currentMark === 'x') {
            latestRef.current.onStartStroke();
            latestRef.current.onMarkX(row, col, 'remove');
            lastTapRef.current = { row, col, time: now, eligibleForDoubleTap: true };
          } else {
            lastTapRef.current = null;
          }

          startCellRef.current = null;
          dragModeRef.current = null;
        },
        onPanResponderTerminate: () => {
          startCellRef.current = null;
          dragModeRef.current = null;
          hasDraggedRef.current = false;
        },
      }),
    [coordFromEvent, updateGridRect]
  );

  const hintTargetSet = useMemo(() => {
    const s = new Set<string>();
    if (activeHint) {
      for (const pt of activeHint.targetCells) s.add(`${pt.row},${pt.col}`);
    }
    return s;
  }, [activeHint]);

  const hintContextSet = useMemo(() => {
    const s = new Set<string>();
    if (activeHint) {
      for (const pt of activeHint.highlightCells) s.add(`${pt.row},${pt.col}`);
    }
    return s;
  }, [activeHint]);

  return (
    <View
      style={[
        styles.boardCard,
        {
          padding: cardPadding,
          backgroundColor: theme.surface,
          borderColor: theme.boardCardBorder,
        },
      ]}
    >
      {showCoordinates && (
        <View
          style={[
            styles.colCoordsRow,
            { marginLeft: coordGutter, width: gridPx, gap: tileGap },
          ]}
        >
          {Array.from({ length: n }, (_, c) => (
            <Text
              key={c}
              style={[
                styles.coordLabel,
                { width: cellSize, color: theme.inkMuted },
              ]}
            >
              {COL_LABELS[c]}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.boardRowWrap}>
        {showCoordinates && (
          <View
            style={[
              styles.rowCoordsCol,
              { width: coordGutter, height: gridPx, gap: tileGap },
            ]}
          >
            {Array.from({ length: n }, (_, r) => (
              <View key={r} style={[styles.rowCoordCell, { height: cellSize }]}>
                <Text style={[styles.coordLabel, { color: theme.inkMuted }]}>
                  {r + 1}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View
          ref={gridRef}
          onLayout={updateGridRect}
          style={[
            styles.gridSurface,
            { width: gridPx, height: gridPx, gap: tileGap },
          ]}
          {...panResponder.panHandlers}
        >
          {puzzle.regions.map((rowRegions, r) => (
            <View
              key={r}
              pointerEvents="none"
              style={[styles.row, { gap: tileGap }]}
            >
              {rowRegions.map((reg, c) => {
                const isHidden =
                  puzzle.mysteryMask[r][c] && !revealedMystery[r][c];
                const key = `${r},${c}`;
                const isError =
                  errorCell !== null &&
                  errorCell.row === r &&
                  errorCell.col === c;
                const isDimmed =
                  focusedRegion !== null && (isHidden || reg !== focusedRegion);
                const isFocused =
                  focusedRegion !== null && !isHidden && reg === focusedRegion;
                const isCrosshair =
                  crosshairHighlight &&
                  !isSolved &&
                  activeCell !== null &&
                  (activeCell.row === r || activeCell.col === c);

                return (
                  <BoardCell
                    key={c}
                    puzzleId={puzzle.id}
                    waveIndex={r + c}
                    cellSize={cellSize}
                    tileRadius={tileRadius}
                    mark={board[r][c]}
                    bgColor={theme.tiles[reg % theme.tiles.length]}
                    foxSkin={foxSkin}
                    eyeExpr={eyeEvent?.row === r ? eyeEvent.kind : 'open'}
                    patternSymbol={
                      colorBlindMode
                        ? COLOR_BLIND_SYMBOLS[reg % COLOR_BLIND_SYMBOLS.length]
                        : null
                    }
                    isDimmed={isDimmed}
                    isFocused={isFocused}
                    isCrosshair={isCrosshair}
                    isMysteryHidden={isHidden}
                    isError={isError}
                    isCelebrating={celebrateCells ? celebrateCells.has(key) : false}
                    isHintTarget={hintTargetSet.has(key)}
                    isHintContext={hintContextSet.has(key)}
                    isSolved={isSolved}
                    errorFlashColor={theme.errorFlash}
                    mysteryBgColor={theme.mysteryBg}
                  />
                );
              })}
            </View>
          ))}

          {/* Floating +Score / Clear! / Playful Emoji Sticker right above newly placed Fox (matching video 00:53-01:37!) */}
          {tilePop && (
            <Animated.View
              key={tilePop.key}
              pointerEvents="none"
              style={[
                styles.tilePopWrap,
                {
                  left: Math.max(
                    4,
                    Math.min(
                      gridPx - 104,
                      tilePop.col * (cellSize + tileGap) + cellSize / 2 - 52
                    )
                  ),
                  top: Math.max(
                    -12,
                    tilePop.row * (cellSize + tileGap) - 20
                  ),
                  opacity: popOpacity,
                  transform: [{ translateY: popRise }, { scale: popScale }],
                },
              ]}
            >
              <View style={styles.tilePopRow}>
                {tilePop.sticker ? (
                  <Text style={styles.tilePopSticker}>{tilePop.sticker}</Text>
                ) : null}
                {tilePop.scoreText ? (
                  <Text style={styles.scorePopText}>{tilePop.scoreText}</Text>
                ) : null}
              </View>
              {tilePop.showClear && (
                <Text style={styles.clearMicroText}>Clear!</Text>
              )}
            </Animated.View>
          )}

          {/* Flawless Finish Banner along bottom of board (matching video 01:37!) */}
          {perfectBanner && (
            <View pointerEvents="none" style={styles.perfectBannerWrap}>
              <Text style={styles.perfectBannerText}>Perfectly marked!</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  boardCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 5,
  },
  colCoordsRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  boardRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowCoordsCol: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  rowCoordCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coordLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  gridSurface: {
    flexDirection: 'column',
    ...(Platform.OS === 'web'
      ? { userSelect: 'none' as const, touchAction: 'none' as const }
      : {}),
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  crosshairOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    zIndex: 0,
  },
  patternSymbol: {
    position: 'absolute',
    top: 3,
    left: 4,
    color: 'rgba(255,255,255,0.68)',
    fontWeight: '800',
  },
  focusRing: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    zIndex: 3,
  },
  mysteryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    opacity: 0.92,
  },
  foxWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  foxSolvedGlow: {
    shadowColor: '#F6B427',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 10,
  },
  hintTargetOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    zIndex: 2,
  },
  hintContextOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 2.5,
    borderColor: 'rgba(92, 58, 40, 0.55)',
    backgroundColor: 'rgba(92, 58, 40, 0.08)',
    zIndex: 1,
  },
  tilePopWrap: {
    position: 'absolute',
    width: 104,
    alignItems: 'center',
    zIndex: 15,
  },
  tilePopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tilePopSticker: {
    fontSize: 22,
  },
  scorePopText: {
    color: '#FDE047',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
    textShadowColor: '#92400E',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  clearMicroText: {
    marginTop: 1,
    color: '#FACC15',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.2,
    textShadowColor: '#78350F',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2.5,
  },
  perfectBannerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 6,
    alignItems: 'center',
    zIndex: 18,
  },
  perfectBannerText: {
    color: '#FDE047',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.3,
    textShadowColor: '#7C2D12',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
});
