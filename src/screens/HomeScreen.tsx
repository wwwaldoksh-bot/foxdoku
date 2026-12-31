import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SanctuaryTab } from '../components/DailyCalendarModal';
import {
  FoxdokuLogo,
  FoxFullBodyIcon,
  SettingsIcon,
  TreatLifeIcon,
  TrophyIcon,
} from '../components/Icons';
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
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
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

function getCountdownToMidnight(): string {
  const now = new Date();
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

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
  onToggleVoice,
  onToggleMusic,
  onToggleHaptics,
  onToggleAutoX,
  onToggleCrosshair,
  onToggleColorBlind,
  onOpenHelp,
}) => {
  const insets = useSafeAreaInsets();
  const [mysteryPractice, setMysteryPractice] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [foxHappy, setFoxHappy] = useState(false);
  const [fedBonus, setFedBonus] = useState(0);
  const [countdown, setCountdown] = useState(getCountdownToMidnight);
  const idleBreath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleBreath, {
          toValue: 1,
          duration: 1850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleBreath, {
          toValue: 0,
          duration: 1850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [idleBreath]);

  const mascotIdleY = idleBreath.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });
  const mascotIdleRotate = idleBreath.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-1.4deg', '1.4deg', '-1.4deg'],
  });

  useEffect(() => {
    const id = setInterval(() => setCountdown(getCountdownToMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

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

  const isHardLevel =
    nextSpec.difficulty === 'hard' ||
    nextSpec.difficulty === 'expert' ||
    nextSpec.difficulty === 'master' ||
    nextSpec.difficulty === 'grandmaster';

  // Cozy companion treat progress (just like Meowdoku's green feeding bar!)
  const treatsEarned = Math.max(0, progress.totalSolved * 3 + 5 - fedBonus);
  const hungerPct = Math.min(100, 35 + ((progress.totalSolved + fedBonus) % 7) * 10);

  const handlePress = (action: () => void) => {
    playSound('tap', progress.settings.soundEnabled);
    triggerHaptic('light', progress.settings.hapticsEnabled);
    action();
  };

  const handleFeedOrPetFox = () => {
    playSound('fox', progress.settings.soundEnabled);
    triggerHaptic('medium', progress.settings.hapticsEnabled);
    setFoxHappy(true);
    if (treatsEarned > 0) setFedBonus((b) => b + 1);
    setTimeout(() => setFoxHappy(false), 1150);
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
          {/* TOP BAR: Badges (Left) • Golden Treats Counter (Center) • Settings (Right) */}
          <View style={styles.topBar}>
            <Pressable
              style={({ pressed }) => [
                styles.avatarBadgeBtn,
                { backgroundColor: theme.surface, borderColor: theme.gold },
                pressed && styles.pressed,
              ]}
              onPress={() => handlePress(() => onOpenDailyCalendar('badges'))}
              accessibilityLabel="Badges and Stats"
            >
              <TrophyIcon size={17} color={theme.gold} />
              <Text style={[styles.avatarBadgeText, { color: theme.ink }]}>
                {progress.achievements.length}/{ACHIEVEMENTS.length}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.centerTreatPill,
                { backgroundColor: theme.surface },
                pressed && styles.pressed,
              ]}
              onPress={() => handlePress(() => onOpenDailyCalendar('stats'))}
            >
              <TreatLifeIcon size={19} filled />
              <Text style={[styles.centerTreatCount, { color: theme.ink }]}>
                {progress.totalSolved}
              </Text>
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

          {/* STACKED 2-LINE FOXDOKU WORDMARK (Screenshot 3!) */}
          <View style={styles.logoCenter}>
            <FoxdokuLogo width={196} dark={theme.isDark} />
          </View>

          {/* HERO STAGE: Left Chapters Circle • Center Standing Full-Body Fox • Right Treat Bubble & Themes */}
          <View style={styles.heroStage}>
            <Pressable
              style={({ pressed }) => [
                styles.sideBubble,
                { backgroundColor: theme.surface, borderColor: theme.gold },
                pressed && styles.pressed,
              ]}
              onPress={() => handlePress(onOpenChapters)}
            >
              <Text style={{ fontSize: 22 }}>🗺️</Text>
              <View style={[styles.sideTag, { backgroundColor: theme.ink }]}>
                <Text style={styles.sideTagText}>Ch.1–6</Text>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.mascotWrap,
                pressed && { transform: [{ scale: 1.05 }] },
              ]}
              onPress={handleFeedOrPetFox}
              accessibilityLabel="Pet or feed the Fox"
            >
              <Animated.View
                style={{
                  transform: [
                    { translateY: mascotIdleY },
                    { rotate: mascotIdleRotate },
                  ],
                }}
              >
                <FoxFullBodyIcon size={136} skin={foxSkin} happy={foxHappy} />
              </Animated.View>
            </Pressable>

            <View style={styles.rightSideCol}>
              <Pressable
                style={({ pressed }) => [
                  styles.thoughtBubble,
                  { backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={handleFeedOrPetFox}
              >
                <TreatLifeIcon size={24} filled />
                <View style={[styles.treatCountBadge, { backgroundColor: theme.foxOrange }]}>
                  <Text style={styles.treatCountText}>{treatsEarned}</Text>
                </View>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.sideBubbleSmall,
                  { backgroundColor: theme.surface, borderColor: theme.indigo },
                  pressed && styles.pressed,
                ]}
                onPress={() => handlePress(onOpenThemes)}
                accessibilityLabel="Themes and Fox Skins"
              >
                <Text style={{ fontSize: 19 }}>{theme.emoji}</Text>
              </Pressable>
            </View>
          </View>

          {/* GREEN COMPANION TREAT PROGRESS BAR (Matching Screenshot 3!) */}
          <View style={styles.hungerRow}>
            <View style={[styles.hungerIconCircle, { backgroundColor: theme.surface }]}>
              <Text style={{ fontSize: 13 }}>🍴</Text>
            </View>
            <View style={[styles.hungerTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.hungerFill,
                  { width: `${hungerPct}%`, backgroundColor: '#56CF32' },
                ]}
              />
            </View>
          </View>

          {/* RESUME SAVED BOARD BANNER (if mid-game) */}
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
                  {saved.title} • {savedFoxCount}/{saved.size} 🦊 •{' '}
                  {formatDuration(saved.elapsedSec)}
                </Text>
              </View>
              <View style={[styles.resumePill, { backgroundColor: theme.foxOrange }]}>
                <Text style={styles.resumePillText}>Resume ›</Text>
              </View>
            </Pressable>
          )}

          {/* PRIMARY ORANGE LEVEL PILL WITH DIFFICULTY RIBBON (Exact Screenshot 3!) */}
          <View style={styles.primaryCtaWrap}>
            <View
              style={[
                styles.diffRibbon,
                {
                  backgroundColor: isHardLevel ? '#D94345' : '#805239',
                },
              ]}
            >
              <Text style={styles.diffRibbonText}>
                {DIFFICULTY_META[nextSpec.difficulty].label}
                {nextSpec.hasMystery ? ' • ?' : ''}
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.bigLevelPill,
                {
                  backgroundColor: theme.foxOrange,
                  borderColor: isHardLevel ? '#D94345' : theme.foxOrangeShadow,
                },
                pressed && styles.pillPressed,
              ]}
              onPress={() =>
                handlePress(() => onStartJourney(progress.currentLevel))
              }
            >
              <Text style={styles.bigLevelText}>
                Level {progress.currentLevel}
              </Text>
            </Pressable>
          </View>

          {/* SECONDARY PERIWINKLE DAILY CHALLENGE PILL WITH LIVE COUNTDOWN (Exact Screenshot 3!) */}
          <View style={styles.dailyCtaWrap}>
            <Pressable
              style={({ pressed }) => [
                styles.bigDailyPill,
                { backgroundColor: '#90A3EC' },
                pressed && styles.pillPressed,
              ]}
              onPress={() => handlePress(() => onOpenDailyCalendar('calendar'))}
            >
              <Text style={styles.bigDailyText}>
                {todayRecord ? 'Daily Challenge ✓' : 'Daily Challenge'}
              </Text>
            </Pressable>
            <View style={styles.countdownTag}>
              <Text style={styles.countdownText}>⏱️ {countdown}</Text>
            </View>
          </View>

          {/* FREE PLAY GRID SELECTOR (Below the fold) */}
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
        voiceEnabled={progress.settings.voiceEnabled}
        musicEnabled={progress.settings.musicEnabled}
        hapticsEnabled={progress.settings.hapticsEnabled}
        autoX={progress.settings.autoX}
        crosshairHighlight={progress.settings.crosshairHighlight}
        colorBlindMode={progress.settings.colorBlindMode}
        onToggleSound={onToggleSound}
        onToggleVoice={onToggleVoice}
        onToggleMusic={onToggleMusic}
        onToggleHaptics={onToggleHaptics}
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
    paddingHorizontal: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 2,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarBadgeText: {
    fontSize: 13,
    fontWeight: '900',
  },
  centerTreatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 2,
  },
  centerTreatCount: {
    fontSize: 16,
    fontWeight: '900',
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 2,
  },
  logoCenter: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 6,
  },
  heroStage: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  sideBubble: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  sideTag: {
    position: 'absolute',
    bottom: -8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  sideTagText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSideCol: {
    alignItems: 'center',
    gap: 10,
  },
  thoughtBubble: {
    width: 58,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  treatCountBadge: {
    position: 'absolute',
    top: -6,
    right: -4,
    minWidth: 22,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  treatCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  sideBubbleSmall: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  hungerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 196,
    marginBottom: 18,
  },
  hungerIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
    zIndex: 2,
    shadowColor: '#8B6248',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  hungerTrack: {
    flex: 1,
    height: 14,
    borderRadius: 999,
    padding: 2,
    overflow: 'hidden',
  },
  hungerFill: {
    height: '100%',
    borderRadius: 999,
  },
  resumeCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 10,
  },
  resumeLeft: {
    flex: 1,
  },
  resumeEyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  resumeTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 1,
  },
  resumePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  resumePillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  primaryCtaWrap: {
    width: '88%',
    alignItems: 'center',
    marginBottom: 16,
  },
  diffRibbon: {
    paddingHorizontal: 22,
    paddingVertical: 4,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginBottom: -2,
    zIndex: 2,
  },
  diffRibbonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  bigLevelPill: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 999,
    borderWidth: 3.5,
    alignItems: 'center',
    shadowColor: '#F49422',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 5,
  },
  bigLevelText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  dailyCtaWrap: {
    width: '88%',
    alignItems: 'center',
    marginBottom: 26,
  },
  bigDailyPill: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 999,
    alignItems: 'center',
    shadowColor: '#90A3EC',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 4,
  },
  bigDailyText: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
  },
  countdownTag: {
    backgroundColor: '#7E91DC',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    marginTop: -2,
  },
  countdownText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    width: '100%',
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
    width: '100%',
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
  pillPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
});
