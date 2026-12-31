import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ChaptersModal } from './src/components/ChaptersModal';
import {
  DailyCalendarModal,
  SanctuaryTab,
} from './src/components/DailyCalendarModal';
import { HowToPlayModal } from './src/components/HowToPlayModal';
import { SplashIntro } from './src/components/SplashIntro';
import { ThemesModal } from './src/components/ThemesModal';
import {
  AchievementDef,
  evaluateNewAchievements,
} from './src/engine/achievements';
import {
  formatDateKey,
  getDailyPuzzle,
  getJourneyPuzzle,
  getPracticePuzzle,
} from './src/engine/levels';
import { Difficulty, PuzzleData } from './src/engine/types';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import {
  computeDailyStreak,
  DEFAULT_PROGRESS,
  loadProgress,
  PlayerProgress,
  SavedGameSession,
  saveProgress,
} from './src/storage/progress';
import { FoxSkinId, getTheme, ThemeId, THEMES } from './src/theme/themes';
import { playSound, setZenMusicEnabled } from './src/utils/feedback';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleData | null>(null);
  const [practiceMystery, setPracticeMystery] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [calendarModal, setCalendarModal] = useState<{
    visible: boolean;
    tab: SanctuaryTab;
  }>({ visible: false, tab: 'calendar' });

  const theme = getTheme(progress.settings.themeId);

  useEffect(() => {
    loadProgress().then((loaded) => {
      const todayKey = formatDateKey();
      const syncedStreak = computeDailyStreak(loaded.dailyRecords, todayKey);
      const updated =
        syncedStreak !== loaded.dailyStreak
          ? { ...loaded, dailyStreak: syncedStreak }
          : loaded;
      setProgress(updated);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setZenMusicEnabled(progress.settings.musicEnabled);
  }, [hydrated, progress.settings.musicEnabled]);

  const updateProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const openPuzzle = useCallback(
    (puzzle: PuzzleData) => {
      setActivePuzzle(puzzle);
      if (!progress.settings.seenTutorial) {
        setShowHelp(true);
        updateProgress((prev) => ({
          ...prev,
          settings: { ...prev.settings, seenTutorial: true },
        }));
      }
    },
    [progress.settings.seenTutorial, updateProgress]
  );

  const handleStartJourney = useCallback(
    (levelNumber: number) => openPuzzle(getJourneyPuzzle(levelNumber)),
    [openPuzzle]
  );

  const handleStartDaily = useCallback(
    (dateKey: string) => openPuzzle(getDailyPuzzle(dateKey)),
    [openPuzzle]
  );

  const handleStartPractice = useCallback(
    (difficulty: Difficulty, hasMystery: boolean) => {
      setPracticeMystery(hasMystery);
      const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
      openPuzzle(getPracticePuzzle(difficulty, seed, hasMystery));
    },
    [openPuzzle]
  );

  const handleResumeSession = useCallback(() => {
    const saved = progress.savedSession;
    if (!saved) return;
    if (saved.mode === 'journey') {
      openPuzzle(getJourneyPuzzle(saved.levelNumber ?? progress.currentLevel));
    } else if (saved.mode === 'daily') {
      openPuzzle(getDailyPuzzle(saved.dailyDate ?? formatDateKey()));
    } else {
      setPracticeMystery(saved.hasMystery);
      openPuzzle(getPracticePuzzle(saved.difficulty, saved.seed, saved.hasMystery));
    }
  }, [openPuzzle, progress.currentLevel, progress.savedSession]);

  const handleSaveSession = useCallback(
    (session: SavedGameSession | null) => {
      updateProgress((prev) => ({
        ...prev,
        savedSession: session,
      }));
    },
    [updateProgress]
  );

  const handleToggleSound = useCallback(() => {
    updateProgress((prev) => {
      const nextOn = !prev.settings.soundEnabled;
      if (nextOn) playSound('fox', true);
      return {
        ...prev,
        settings: { ...prev.settings, soundEnabled: nextOn },
      };
    });
  }, [updateProgress]);

  const handleToggleVoice = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, voiceEnabled: !prev.settings.voiceEnabled },
    }));
  }, [updateProgress]);

  const handleToggleMusic = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        musicEnabled: !prev.settings.musicEnabled,
      },
    }));
  }, [updateProgress]);

  const handleToggleHaptics = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        hapticsEnabled: !prev.settings.hapticsEnabled,
      },
    }));
  }, [updateProgress]);

  const handleToggleAutoX = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, autoX: !prev.settings.autoX },
    }));
  }, [updateProgress]);

  const handleToggleCrosshair = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        crosshairHighlight: !prev.settings.crosshairHighlight,
      },
    }));
  }, [updateProgress]);

  const handleToggleColorBlind = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        colorBlindMode: !prev.settings.colorBlindMode,
      },
    }));
  }, [updateProgress]);

  const handleSelectTheme = useCallback(
    (themeId: ThemeId) => {
      playSound('tap', progress.settings.soundEnabled);
      updateProgress((prev) => {
        const chosen = THEMES[themeId];
        const canEquipSkin = prev.totalSolved >= chosen.unlockSolved;
        return {
          ...prev,
          settings: {
            ...prev.settings,
            themeId,
            foxSkin: canEquipSkin ? chosen.defaultSkin : prev.settings.foxSkin,
          },
        };
      });
    },
    [progress.settings.soundEnabled, updateProgress]
  );

  const handleSelectSkin = useCallback(
    (foxSkin: FoxSkinId) => {
      playSound('fox', progress.settings.soundEnabled);
      updateProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, foxSkin },
      }));
    },
    [progress.settings.soundEnabled, updateProgress]
  );

  const handleConsumeHint = useCallback(
    (kind: 'lantern' | 'sweep' | 'reveal') => {
      updateProgress((prev) => ({
        ...prev,
        hints: { ...prev.hints, [kind]: Math.max(0, prev.hints[kind] - 1) },
      }));
    },
    [updateProgress]
  );

  const handlePuzzleSolved = useCallback(
    (
      puzzle: PuzzleData,
      elapsedSec: number,
      heartsRemaining: number,
      hintsUsed: number
    ): {
      isNewBest: boolean;
      earnedBonusHint: boolean;
      newAchievements: AchievementDef[];
    } => {
      const prevBest = progress.bestTimes[puzzle.difficulty];
      const isNewBest = prevBest === undefined || elapsedSec < prevBest;
      const earnedBonusHint = heartsRemaining === 3;

      const buildNext = (prev: PlayerProgress): {
        next: PlayerProgress;
        unlocked: AchievementDef[];
      } => {
        const nextTotalSolved = prev.totalSolved + 1;
        const nextFlawless = prev.flawlessSolved + (earnedBonusHint ? 1 : 0);
        const nextBestTimes = { ...prev.bestTimes };
        const existingBest = nextBestTimes[puzzle.difficulty];
        if (existingBest === undefined || elapsedSec < existingBest) {
          nextBestTimes[puzzle.difficulty] = elapsedSec;
        }

        let nextLevel = prev.currentLevel;
        const nextLevelRecords = { ...prev.levelRecords };
        if (puzzle.mode === 'journey' && puzzle.levelNumber !== undefined) {
          if (puzzle.levelNumber >= prev.currentLevel) {
            nextLevel = puzzle.levelNumber + 1;
          }
          const prevLvRec = nextLevelRecords[puzzle.levelNumber];
          if (
            !prevLvRec ||
            elapsedSec < prevLvRec.timeSec ||
            (elapsedSec === prevLvRec.timeSec && heartsRemaining > prevLvRec.hearts)
          ) {
            nextLevelRecords[puzzle.levelNumber] = {
              timeSec: elapsedSec,
              hearts: heartsRemaining,
            };
          }
        }

        const nextDailyRecords = { ...prev.dailyRecords };
        let nextStreak = prev.dailyStreak;
        let nextBestStreak = prev.bestStreak;
        if (puzzle.mode === 'daily' && puzzle.dailyDate) {
          const prevRec = nextDailyRecords[puzzle.dailyDate];
          if (!prevRec || elapsedSec < prevRec.timeSec) {
            nextDailyRecords[puzzle.dailyDate] = {
              timeSec: elapsedSec,
              mistakes: 3 - heartsRemaining,
            };
          }
          nextStreak = computeDailyStreak(nextDailyRecords, formatDateKey());
          nextBestStreak = Math.max(prev.bestStreak, nextStreak);
        }

        const candidate: PlayerProgress = {
          ...prev,
          currentLevel: nextLevel,
          totalSolved: nextTotalSolved,
          flawlessSolved: nextFlawless,
          dailyRecords: nextDailyRecords,
          levelRecords: nextLevelRecords,
          dailyStreak: nextStreak,
          bestStreak: nextBestStreak,
          bestTimes: nextBestTimes,
          savedSession: null,
          hints: {
            lantern: Math.min(99, prev.hints.lantern + (earnedBonusHint ? 1 : 0)),
            sweep: Math.min(
              99,
              prev.hints.sweep + (nextTotalSolved % 3 === 0 ? 1 : 0)
            ),
            reveal: Math.min(
              99,
              prev.hints.reveal + (nextTotalSolved % 4 === 0 ? 1 : 0)
            ),
          },
        };

        const unlocked = evaluateNewAchievements({
          nextProgress: candidate,
          puzzle,
          elapsedSec,
          heartsRemaining,
          hintsUsed,
        });

        const nextAchievements =
          unlocked.length > 0
            ? Array.from(
                new Set([...prev.achievements, ...unlocked.map((a) => a.id)])
              )
            : prev.achievements;

        return {
          next: { ...candidate, achievements: nextAchievements },
          unlocked,
        };
      };

      const { unlocked: newAchievements } = buildNext(progress);
      updateProgress((prev) => buildNext(prev).next);

      return { isNewBest, earnedBonusHint, newAchievements };
    },
    [progress, updateProgress]
  );

  const handleNextPuzzle = useCallback(() => {
    if (!activePuzzle) return;
    if (activePuzzle.mode === 'journey') {
      const nextNum = (activePuzzle.levelNumber ?? progress.currentLevel) + 1;
      setActivePuzzle(getJourneyPuzzle(nextNum));
    } else if (activePuzzle.mode === 'daily') {
      setActivePuzzle(getJourneyPuzzle(progress.currentLevel));
    } else {
      const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
      setActivePuzzle(
        getPracticePuzzle(activePuzzle.difficulty, seed, practiceMystery)
      );
    }
  }, [activePuzzle, practiceMystery, progress.currentLevel]);

  if (!hydrated) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loading, { backgroundColor: theme.bg }]}>
          <ActivityIndicator size="large" color={theme.foxOrange} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar style={theme.isDark ? 'light' : 'dark'} />
        <SplashIntro theme={theme} onFinish={() => setShowSplash(false)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {activePuzzle ? (
        <GameScreen
          puzzle={activePuzzle}
          progress={progress}
          theme={theme}
          onBackHome={() => setActivePuzzle(null)}
          onNextPuzzle={handleNextPuzzle}
          onSaveSession={handleSaveSession}
          onToggleSound={handleToggleSound}
          onToggleVoice={handleToggleVoice}
          onToggleMusic={handleToggleMusic}
          onToggleHaptics={handleToggleHaptics}
          onToggleAutoX={handleToggleAutoX}
          onToggleCrosshair={handleToggleCrosshair}
          onToggleColorBlind={handleToggleColorBlind}
          onOpenThemes={() => setShowThemes(true)}
          onOpenHelp={() => setShowHelp(true)}
          onConsumeHint={handleConsumeHint}
          onPuzzleSolved={handlePuzzleSolved}
        />
      ) : (
        <HomeScreen
          progress={progress}
          theme={theme}
          onStartJourney={handleStartJourney}
          onOpenChapters={() => setShowChapters(true)}
          onResumeSession={handleResumeSession}
          onOpenDailyCalendar={(tab) => setCalendarModal({ visible: true, tab })}
          onOpenThemes={() => setShowThemes(true)}
          onStartPractice={handleStartPractice}
          onToggleSound={handleToggleSound}
          onToggleVoice={handleToggleVoice}
          onToggleMusic={handleToggleMusic}
          onToggleHaptics={handleToggleHaptics}
          onToggleAutoX={handleToggleAutoX}
          onToggleCrosshair={handleToggleCrosshair}
          onToggleColorBlind={handleToggleColorBlind}
          onOpenHelp={() => setShowHelp(true)}
        />
      )}

      <HowToPlayModal visible={showHelp} onClose={() => setShowHelp(false)} />

      <ThemesModal
        visible={showThemes}
        theme={theme}
        activeThemeId={progress.settings.themeId}
        activeSkinId={progress.settings.foxSkin}
        colorBlindMode={progress.settings.colorBlindMode}
        totalSolved={progress.totalSolved}
        onSelectTheme={handleSelectTheme}
        onSelectSkin={handleSelectSkin}
        onToggleColorBlind={handleToggleColorBlind}
        onClose={() => setShowThemes(false)}
      />

      <ChaptersModal
        visible={showChapters}
        theme={theme}
        progress={progress}
        onSelectLevel={(lv) => {
          setShowChapters(false);
          handleStartJourney(lv);
        }}
        onClose={() => setShowChapters(false)}
      />

      <DailyCalendarModal
        visible={calendarModal.visible}
        initialTab={calendarModal.tab}
        theme={theme}
        progress={progress}
        onSelectDate={handleStartDaily}
        onClose={() => setCalendarModal((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
