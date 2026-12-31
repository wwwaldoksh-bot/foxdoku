import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polyline, Stop } from 'react-native-svg';
import { AchievementDef } from '../engine/achievements';
import { PuzzleData } from '../engine/types';
import { formatDuration } from '../storage/progress';
import { PALETTE } from '../theme/palette';
import { analyzePaceInsight, computeBeatPercent } from '../utils/feedback';
import { buildShareText } from '../utils/shareCard';
import { FoxIcon, HeartIcon, LightbulbIcon, TrophyIcon } from './Icons';

type VictoryModalProps = {
  visible: boolean;
  puzzle: PuzzleData;
  elapsedSec: number;
  score?: number;
  foxTimestamps?: number[];
  heartsRemaining: number;
  dailyStreak: number;
  hintsUsed: number;
  isNewBest: boolean;
  earnedBonusHint: boolean;
  newAchievements: AchievementDef[];
  onNext: () => void;
  onHome: () => void;
};

const WEEK_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

const FoxPaceChart: React.FC<{
  timestamps: number[];
  totalSec: number;
  boardSize: number;
}> = ({ timestamps, totalSec, boardSize }) => {
  const safeStamps =
    timestamps.length > 0
      ? timestamps
      : Array.from({ length: boardSize }, (_, i) =>
          Math.max(1, Math.round(((i + 1) / boardSize) * Math.max(5, totalSec)))
        );
  const maxT = Math.max(totalSec, safeStamps[safeStamps.length - 1] ?? 1, 1);
  const maxY = Math.max(safeStamps.length, 1);
  const w = 256;
  const h = 76;
  const padX = 12;
  const padY = 10;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const points: { x: number; y: number }[] = [
    { x: padX, y: h - padY },
    ...safeStamps.map((t, idx) => ({
      x: padX + Math.min(1, t / maxT) * innerW,
      y: h - padY - ((idx + 1) / maxY) * innerH,
    })),
  ];

  const polyStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    `M ${points[0].x.toFixed(1)} ${h - padY} ` +
    points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
    ` L ${points[points.length - 1].x.toFixed(1)} ${h - padY} Z`;

  return (
    <View style={styles.paceGraphWrap}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="paceFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
            <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#paceFill)" />
        <Polyline
          points={polyStr}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.slice(1).map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3.8}
            fill="#FFFFFF"
            stroke="#EA580C"
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.paceAxisRow}>
        <Text style={styles.paceAxisLabel}>Start</Text>
        <Text style={styles.paceAxisLabel}>{formatDuration(totalSec)} • Finish</Text>
      </View>
    </View>
  );
};

export const VictoryModal: React.FC<VictoryModalProps> = ({
  visible,
  puzzle,
  elapsedSec,
  score = 0,
  foxTimestamps = [],
  heartsRemaining,
  dailyStreak,
  hintsUsed,
  isNewBest,
  earnedBonusHint,
  newAchievements,
  onNext,
  onHome,
}) => {
  const isPerfect = heartsRemaining === 3;
  const [copied, setCopied] = useState(false);
  const beatPct = computeBeatPercent(puzzle.size, elapsedSec, heartsRemaining);
  const paceInsight = analyzePaceInsight(foxTimestamps, elapsedSec);
  const todayIdx = new Date().getDay();

  const handleShare = async () => {
    const message = buildShareText({
      puzzle,
      elapsedSec,
      heartsRemaining,
      dailyStreak,
      hintsUsed,
    });
    if (Platform.OS === 'web') {
      try {
        await navigator.clipboard?.writeText(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
      return;
    }
    try {
      await Share.share({ message });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <ScrollView
          contentContainerStyle={styles.scrollCenter}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.foxHalo}>
              <FoxIcon size={66} golden />
            </View>

            <Text style={styles.eyebrow}>
              {isPerfect ? 'FLAWLESS CLEAR!' : 'WELL SOLVED!'}
            </Text>
            <Text style={styles.title}>{puzzle.title} Complete</Text>

            {/* Beat XX.X% of players! pill */}
            <View style={styles.beatPill}>
              <Text style={styles.beatPillText}>
                🏆 Beat <Text style={styles.beatPillBold}>{beatPct}%</Text> of players!
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>TIME</Text>
                <Text style={styles.statValue}>{formatDuration(elapsedSec)}</Text>
                {isNewBest && (
                  <View style={styles.bestBadge}>
                    <TrophyIcon size={12} />
                    <Text style={styles.bestText}>Best!</Text>
                  </View>
                )}
              </View>

              <View style={styles.statPill}>
                <Text style={styles.statLabel}>SCORE</Text>
                <Text style={[styles.statValue, { color: '#B5409C' }]}>
                  {score > 0 ? score : puzzle.size * 1000}
                </Text>
                <View style={styles.heartsInline}>
                  {[0, 1, 2].map((i) => (
                    <HeartIcon key={i} size={15} filled={i < heartsRemaining} />
                  ))}
                </View>
              </View>
            </View>

            {/* Highlight! Foxes Placed Pace Line Graph (from Meowdoku Video!) */}
            <View style={styles.highlightCard}>
              <View style={styles.highlightHead}>
                <Text style={styles.highlightBadge}>✨ Highlight!</Text>
                <Text style={styles.highlightTitle}>Foxes Placed</Text>
              </View>
              <FoxPaceChart
                timestamps={foxTimestamps}
                totalSec={elapsedSec}
                boardSize={puzzle.size}
              />
              <Text style={styles.paceInsightText}>{paceInsight}</Text>
            </View>

            {/* Daily Weekly Streak Strip (SUN–SAT) */}
            {puzzle.mode === 'daily' && (
              <View style={styles.weekStripCard}>
                <Text style={styles.weekStripLabel}>
                  🔥 {Math.max(1, dailyStreak)} Day Daily Streak
                </Text>
                <View style={styles.weekRow}>
                  {WEEK_DAYS.map((day, idx) => {
                    const isDone =
                      idx === todayIdx ||
                      (idx < todayIdx && todayIdx - idx < dailyStreak);
                    return (
                      <View key={day} style={styles.weekDayCol}>
                        <Text style={styles.weekDayLabel}>{day}</Text>
                        <View
                          style={[
                            styles.weekDot,
                            isDone && styles.weekDotDone,
                            idx === todayIdx && styles.weekDotToday,
                          ]}
                        >
                          <Text style={styles.weekDotIcon}>
                            {isDone ? '✓' : idx === 6 ? '🎁' : ''}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {newAchievements.length > 0 && (
              <View style={styles.achBanner}>
                <Text style={styles.achTitle}>
                  🏅 Unlocked:{' '}
                  {newAchievements.map((a) => `${a.emoji} ${a.title}`).join(' • ')}
                </Text>
              </View>
            )}

            {earnedBonusHint && (
              <View style={styles.rewardBanner}>
                <LightbulbIcon size={18} />
                <Text style={styles.rewardText}>
                  Perfect bonus: <Text style={styles.bold}>+1 Hint</Text>
                </Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
              onPress={onNext}
            >
              <Text style={styles.primaryBtnText}>
                {puzzle.mode === 'journey'
                  ? `Next: Level ${(puzzle.levelNumber ?? 1) + 1}`
                  : puzzle.mode === 'daily'
                    ? 'Continue Journey'
                    : 'Next Puzzle'}
              </Text>
            </Pressable>

            <View style={styles.bottomRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.halfBtn,
                  styles.shareBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleShare}
              >
                <Text style={styles.shareBtnText}>
                  {copied ? '✓ Copied!' : '📤 Share Result'}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.halfBtn,
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
                onPress={onHome}
              >
                <Text style={styles.secondaryBtnText}>Home</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

type GameOverModalProps = {
  visible: boolean;
  puzzleTitle: string;
  onSecondChance: () => void;
  onRetry: () => void;
  onHome: () => void;
};

export const GameOverModal: React.FC<GameOverModalProps> = ({
  visible,
  puzzleTitle,
  onSecondChance,
  onRetry,
  onHome,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.foxHalo, { backgroundColor: PALETTE.heartRedSoft }]}>
            <FoxIcon size={64} sleeping />
          </View>

          <Text style={[styles.eyebrow, { color: PALETTE.heartRed }]}>
            OUT OF HEARTS
          </Text>
          <Text style={styles.title}>Foxes Need Space!</Text>
          <Text style={styles.subtitle}>
            You ran out of hearts on {puzzleTitle}. Continue with a fresh heart
            or restart—zero ads!
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
            onPress={onSecondChance}
          >
            <Text style={styles.primaryBtnText}>Continue (+1 Heart)</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.fullSecondaryBtn,
              pressed && styles.pressed,
            ]}
            onPress={onRetry}
          >
            <Text style={styles.secondaryBtnText}>Restart Puzzle</Text>
          </Pressable>

          <Pressable style={styles.textBtn} onPress={onHome}>
            <Text style={styles.textBtnLabel}>Back to Home</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(71, 41, 26, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 375,
    backgroundColor: PALETTE.surface,
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#5C3A28',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 10,
  },
  foxHalo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: PALETTE.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: PALETTE.gold,
    marginBottom: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: PALETTE.ink,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: PALETTE.inkMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 12,
  },
  statPill: {
    flex: 1,
    backgroundColor: PALETTE.bg,
    borderRadius: 18,
    paddingVertical: 11,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: PALETTE.inkMuted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 21,
    fontWeight: '900',
    color: PALETTE.ink,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: PALETTE.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  bestText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#A1680A',
  },
  heartsInline: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: 4,
  },
  heartsNote: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PALETTE.inkSoft,
  },
  achBanner: {
    backgroundColor: PALETTE.greenSoft,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  achTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: PALETTE.greenAccent,
    textAlign: 'center',
  },
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: PALETTE.goldSoft,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 14,
    width: '100%',
    justifyContent: 'center',
  },
  rewardText: {
    fontSize: 13,
    color: PALETTE.inkSoft,
  },
  bold: {
    fontWeight: '800',
    color: PALETTE.ink,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: PALETTE.foxOrange,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.foxOrangeShadow,
    marginBottom: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  halfBtn: {
    flex: 1,
    paddingVertical: 12.5,
    borderRadius: 16,
    alignItems: 'center',
  },
  shareBtn: {
    backgroundColor: PALETTE.greenSoft,
  },
  shareBtnText: {
    color: PALETTE.greenAccent,
    fontSize: 13.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    backgroundColor: PALETTE.bg,
  },
  fullSecondaryBtn: {
    width: '100%',
    backgroundColor: PALETTE.bg,
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: PALETTE.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  textBtn: {
    marginTop: 10,
    paddingVertical: 6,
  },
  textBtnLabel: {
    color: PALETTE.inkMuted,
    fontSize: 13.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ translateY: 1 }],
  },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 14,
  },
  beatPill: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginTop: 6,
    marginBottom: 12,
  },
  beatPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#92400E',
  },
  beatPillBold: {
    fontWeight: '900',
    color: '#EA580C',
  },
  highlightCard: {
    width: '100%',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  highlightHead: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  highlightBadge: {
    backgroundColor: '#F59E0B',
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  highlightTitle: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#92400E',
  },
  paceGraphWrap: {
    width: '100%',
    alignItems: 'center',
  },
  paceAxisRow: {
    width: 244,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  paceAxisLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  paceInsightText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#78350F',
    textAlign: 'center',
    marginTop: 6,
  },
  weekStripCard: {
    width: '100%',
    backgroundColor: PALETTE.bg,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  weekStripLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: PALETTE.ink,
    marginBottom: 8,
  },
  weekRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekDayCol: {
    alignItems: 'center',
    gap: 4,
  },
  weekDayLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: PALETTE.inkMuted,
  },
  weekDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EAE0D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotDone: {
    backgroundColor: '#56CF32',
  },
  weekDotToday: {
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  weekDotIcon: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
