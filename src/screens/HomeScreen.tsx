import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CalendarIcon,
  FlameIcon,
  FoxdokuLogo,
  FoxIcon,
  HelpCircleIcon,
  SettingsIcon,
  TrophyIcon,
} from '../components/Icons';
import { SanctuaryTab } from '../components/DailyCalendarModal';
import { SettingsModal } from '../components/SettingsModal';
import { ACHIEVEMENTS } from '../engine/achievements';
import { formatDateKey, getLevelSpec } from '../engine/levels';
import { Difficulty, DIFFICULTY_META } from '../engine/types';
import { formatDuration, PlayerProgress } from '../storage/progress';
import { AppTheme } from '../theme/themes';
import { playSound, triggerHaptic } from '../utils/feedback';

type HomeScreenProps = {
  progress: PlayerProgress;
  theme: AppTheme;
  onStartJourney: (levelNumber: number) => void;
  onOpenChapters: () => void;
  onResumeSession: () => void;
  onOpenDailyCalendar: (tab: SanctuaryTab) => void;
  onOpenThemes: () => void;
  onStartPractice: (difficulty: Difficulty, hasMystery: boolean) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleAutoX: () => void;
  onToggleCrosshair: () => void;
  onToggleColorBlind: () => void;
  onOpenHelp: () => void;
};

const PRACTICE_ORDER: Difficulty[] = [
  'easy',
  'medium',
  'hard',
  'expert',
  'master',
  'grandmaster',
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  theme,
  onStartJourney,
  onOpenChapters,
  onResumeSession,
  onOpenDailyCalendar,
  onOpenThemes,
  onStartPractice,
  onToggleSound,
  onToggleMusic,
  onToggleAutoX,
  onToggleCrosshair,
  onToggleColorBlind,
  onOpenHelp,
}) => {
  const insets = useSafeAreaInsets();
  const [mysteryPractice, setMysteryPractice] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const todayKey = formatDateKey();
  const todayRecord = progress.dailyRecords[todayKey];
  const nextSpec = getLevelSpec(progress.currentLevel);
  const foxSkin = progress.settings.foxSkin;
  const saved = progress.savedSession;
  const savedFoxCount = saved
    ? saved.board.reduce(
        (acc, row) => acc + row.filter((cell) => cell === 'fox').length,
        0
      )
    : 0;

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const handlePress = (action: () => void) => {
    playSound('tap', progress.settings.soundEnabled);
    triggerHaptic('light', progress.settings.hapticsEnabled);
    action();
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 22) + 14 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Top Status Row */}
          <View style={styles.topBar}>
            <View style={styles.badgesRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.pillBadge,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(() => onOpenDailyCalendar('stats'))}
              >
                <FlameIcon size={16} color={theme.foxOrange} />
                <Text style={[styles.pillBadgeText, { color: theme.ink }]}>
                  {progress.dailyStreak}d
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.pillBadge,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(() => onOpenDailyCalendar('badges'))}
                accessibilityLabel="Badges and Achievements"
              >
                <TrophyIcon size={16} color={theme.gold} />
                <Text style={[styles.pillBadgeText, { color: theme.ink }]}>
                  {progress.achievements.length}/{ACHIEVEMENTS.length}
                </Text>
              </Pressable>
            </View>

            <View style={styles.topActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.circleBtn,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(onOpenThemes)}
                accessibilityLabel="Themes & Skins"
              >
                <Text style={{ fontSize: 18 }}>{theme.emoji}</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.circleBtn,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(onOpenHelp)}
                accessibilityLabel="How to Play"
              >
                <HelpCircleIcon size={21} color={theme.ink} />
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.circleBtn,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(() => setShowSettings(true))}
                accessibilityLabel="Settings"
              >
                <SettingsIcon size={21} color={theme.ink} />
              </Pressable>
            </View>
          </View>

          {/* Hero Mascot (Tap to hear Fox Yip!) + Iconic FOXDOKU Wordmark */}
          <View style={styles.hero}>
            <Pressable
              style={({ pressed }) => [
                styles.heroHalo,
                { backgroundColor: theme.surface },
                pressed && styles.heroHaloPressed,
              ]}
              onPress={() => {
                playSound('fox', progress.settings.soundEnabled);
                triggerHaptic('medium', progress.settings.hapticsEnabled);
              }}
              accessibilityLabel="Pet the Fox"
            >
              <FoxIcon size={82} skin={foxSkin} />
            </Pressable>
            <FoxdokuLogo width={250} dark={theme.isDark} />
            <Text style={[styles.tagline, { color: theme.inkSoft }]}>
              New Logic Puzzle • {theme.name}
            </Text>
          </View>

          {/* Auto-Saved In-Progress Board Banner */}
          {saved && (
            <Pressable
              style={({ pressed }) => [
                styles.resumeCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.foxOrange,
                },
                pressed && styles.pressed,
              ]}
              onPress={() => handlePress(onResumeSession)}
            >
              <View style={styles.resumeLeft}>
                <Text style={[styles.resumeEyebrow, { color: theme.foxOrange }]}>
                  IN-PROGRESS BOARD
                </Text>
                <Text style={[styles.resumeTitle, { color: theme.ink }]}>
                  {saved.title}
                </Text>
                <Text style={[styles.resumeMeta, { color: theme.inkMuted }]}>
                  {savedFoxCount}/{saved.size} 🦊 • {saved.hearts}/3 ❤️ •{' '}
                  {formatDuration(saved.elapsedSec)}
                </Text>
              </View>
              <View
                style={[styles.resumePill, { backgroundColor: theme.foxOrange }]}
              >
                <Text style={styles.resumePillText}>Resume ›</Text>
              </View>
            </Pressable>
          )}

          {/* Primary Play Card */}
          <View style={[styles.mainCard, { backgroundColor: theme.surface }]}>
            <View style={styles.mainCardTop}>
              <View>
                <Text style={[styles.cardEyebrow, { color: theme.foxOrange }]}>
                  CURRENT LEVEL
                </Text>
                <Text style={[styles.levelBig, { color: theme.ink }]}>
                  Level {progress.currentLevel}
                </Text>
              </View>
              <Pressable
                style={({ pressed }) => [
                  styles.chaptersPill,
                  { backgroundColor: theme.bg },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(onOpenChapters)}
              >
                <Text style={{ fontSize: 15 }}>🗺️</Text>
                <Text style={[styles.chaptersPillText, { color: theme.ink }]}>
                  Chapters
                </Text>
              </Pressable>
            </View>

            <View style={styles.chipsRow}>
              <View style={[styles.metaChip, { backgroundColor: theme.bg }]}>
                <Text style={[styles.metaChipText, { color: theme.inkSoft }]}>
                  {nextSpec.size}×{nextSpec.size} •{' '}
                  {DIFFICULTY_META[nextSpec.difficulty].label}
                </Text>
              </View>
              {nextSpec.hasMystery && (
                <View style={[styles.fogBadge, { backgroundColor: theme.indigoSoft }]}>
                  <Text style={[styles.fogBadgeText, { color: theme.indigo }]}>
                    ? Mystery Tiles
                  </Text>
                </View>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.playBtn,
                {
                  backgroundColor: theme.foxOrange,
                  borderBottomColor: theme.foxOrangeShadow,
                },
                pressed && styles.playBtnPressed,
              ]}
              onPress={() =>
                handlePress(() => onStartJourney(progress.currentLevel))
              }
            >
              <Text style={styles.playBtnText}>
                {progress.currentLevel === 1
                  ? 'Play Level 1'
                  : `Continue Level ${progress.currentLevel}`}
              </Text>
            </Pressable>
          </View>

          {/* Daily Sanctuary Calendar Card */}
          <Pressable
            style={({ pressed }) => [
              styles.dailyCard,
              { backgroundColor: theme.surface },
              pressed && styles.pressed,
            ]}
            onPress={() => handlePress(() => onOpenDailyCalendar('calendar'))}
          >
            <View style={[styles.dailyIcon, { backgroundColor: theme.goldSoft }]}>
              <CalendarIcon size={25} color={theme.foxOrange} />
            </View>
            <View style={styles.dailyBody}>
              <View style={styles.dailyTitleRow}>
                <Text style={[styles.dailyTitle, { color: theme.ink }]}>
                  Daily Calendar
                </Text>
                {todayRecord ? (
                  <View style={[styles.donePill, { backgroundColor: theme.greenSoft }]}>
                    <Text style={[styles.donePillText, { color: theme.greenAccent }]}>
                      ✓ {formatDuration(todayRecord.timeSec)}
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.todayPill, { backgroundColor: theme.badgeRed }]}>
                    <Text style={styles.todayPillText}>TODAY</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.dailySub, { color: theme.inkMuted }]}>
                {todayLabel} • Play today or catch up on past days
              </Text>
            </View>
            <Text style={[styles.chevron, { color: theme.inkMuted }]}>›</Text>
          </Pressable>

          {/* Free Play Grid Selector */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>
              Free Play
            </Text>
            <Pressable
              style={[
                styles.fogSwitch,
                {
                  backgroundColor: mysteryPractice
                    ? theme.indigo
                    : theme.surface,
                },
              ]}
              onPress={() =>
                handlePress(() => setMysteryPractice((prev) => !prev))
              }
            >
              <Text
                style={[
                  styles.fogSwitchText,
                  { color: mysteryPractice ? '#FFFFFF' : theme.inkSoft },
                ]}
              >
                ? Mystery {mysteryPractice ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.practiceGrid}>
            {PRACTICE_ORDER.map((diff, idx) => {
              const meta = DIFFICULTY_META[diff];
              const best = progress.bestTimes[diff];
              const tileColor = theme.tiles[idx];
              return (
                <Pressable
                  key={diff}
                  style={({ pressed }) => [
                    styles.practiceCard,
                    { backgroundColor: theme.surface },
                    pressed && styles.pressed,
                  ]}
                  onPress={() =>
                    handlePress(() => onStartPractice(diff, mysteryPractice))
                  }
                >
                  <View
                    style={[
                      styles.practiceColorPill,
                      { backgroundColor: tileColor },
                    ]}
                  >
                    <Text style={styles.practiceSize}>
                      {meta.size}×{meta.size}
                    </Text>
                  </View>
                  <Text style={[styles.practiceLabel, { color: theme.ink }]}>
                    {meta.label}
                  </Text>
                  <Text style={[styles.practiceBest, { color: theme.inkMuted }]}>
                    {best !== undefined ? formatDuration(best) : 'Play'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.footerNote, { color: theme.inkMuted }]}>
            Pure Logic • Offline Play • Zero Ads
          </Text>
        </View>
      </ScrollView>

      <SettingsModal
        visible={showSettings}
        theme={theme}
        foxSkin={foxSkin}
        soundEnabled={progress.settings.soundEnabled}
        musicEnabled={progress.settings.musicEnabled}
        autoX={progress.settings.autoX}
        crosshairHighlight={progress.settings.crosshairHighlight}
        colorBlindMode={progress.settings.colorBlindMode}
        onToggleSound={onToggleSound}
        onToggleMusic={onToggleMusic}
        onToggleAutoX={onToggleAutoX}
        onToggleCrosshair={onToggleCrosshair}
        onToggleColorBlind={onToggleColorBlind}
        onOpenThemes={onOpenThemes}
        onOpenHowToPlay={onOpenHelp}
        onClose={() => setShowSettings(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 440,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  pillBadgeText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  hero: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  heroHalo: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#DF7A3A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 5,
  },
  heroHaloPressed: {
    transform: [{ scale: 1.08 }],
  },
  tagline: {
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  resumeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 14,
    gap: 12,
    shadowColor: '#DF7A3A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 3,
  },
  resumeLeft: {
    flex: 1,
  },
  resumeEyebrow: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  resumeTitle: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 1,
  },
  resumeMeta: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  resumePill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  resumePillText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
  },
  mainCard: {
    borderRadius: 26,
    padding: 20,
    marginBottom: 14,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
    elevation: 4,
  },
  mainCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  levelBig: {
    fontSize: 28,
    fontWeight: '900',
  },
  chaptersPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
  },
  chaptersPillText: {
    fontSize: 13,
    fontWeight: '800',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    marginBottom: 16,
  },
  metaChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
  },
  metaChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  fogBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  fogBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  playBtn: {
    paddingVertical: 15,
    borderRadius: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
  },
  playBtnPressed: {
    opacity: 0.9,
    transform: [{ translateY: 1 }],
  },
  playBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    padding: 15,
    marginBottom: 22,
    gap: 13,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  dailyIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyBody: {
    flex: 1,
  },
  dailyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dailyTitle: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  dailySub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  todayPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  todayPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  donePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  donePillText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  chevron: {
    fontSize: 26,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '900',
  },
  fogSwitch: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  fogSwitchText: {
    fontSize: 12,
    fontWeight: '800',
  },
  practiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  practiceCard: {
    width: '31%',
    flexGrow: 1,
    minWidth: 96,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 2,
  },
  practiceColorPill: {
    width: '100%',
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  practiceSize: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  practiceLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  practiceBest: {
    fontSize: 11.5,
    marginTop: 2,
    fontWeight: '700',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.98 }],
  },
});
