import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { AchievementDef } from '../engine/achievements';
import { PuzzleData } from '../engine/types';
import { formatDuration } from '../storage/progress';
import { PALETTE } from '../theme/palette';
import { analyzePaceInsight, computeBeatPercent } from '../utils/feedback';
import { buildShareText } from '../utils/shareCard';
import { FoxFullBodyIcon, FoxIcon, TreatLifeIcon } from './Icons';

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
  const w = 264;
  const h = 148;
  const padX = 18;
  const padY = 16;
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

  return (
    <View style={styles.paceGraphWrap}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {[0.25, 0.5, 0.75].map((f) => (
          <React.Fragment key={f}>
            <Line
              x1={padX}
              y1={padY + innerH * f}
              x2={w - padX}
              y2={padY + innerH * f}
              stroke="rgba(255,222,160,0.18)"
              strokeWidth={1}
            />
            <Line
              x1={padX + innerW * f}
              y1={padY}
              x2={padX + innerW * f}
              y2={h - padY}
              stroke="rgba(255,222,160,0.18)"
              strokeWidth={1}
            />
          </React.Fragment>
        ))}
        <Line
          x1={padX}
          y1={padY}
          x2={padX}
          y2={h - padY}
          stroke="#FDE68A"
          strokeWidth={1.5}
          opacity={0.7}
        />
        <Line
          x1={padX}
          y1={h - padY}
          x2={w - padX}
          y2={h - padY}
          stroke="#FDE68A"
          strokeWidth={1.5}
          opacity={0.7}
        />
        <Polyline
          points={polyStr}
          fill="none"
          stroke="#FCD34D"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.slice(1).map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={4.2}
            fill="#FEF08A"
            stroke="#EA580C"
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.paceAxisRow}>
        <Text style={styles.paceAxisLabel}>Start</Text>
        <Text style={styles.paceAxisLabel}>Finish</Text>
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
  const [step, setStep] = useState<'streak' | 'highlight' | 'cleared'>('highlight');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (visible) {
      setStep(puzzle.mode === 'daily' ? 'streak' : 'highlight');
      setCopied(false);
    }
  }, [visible, puzzle.mode]);

  const beatPct = computeBeatPercent(puzzle.size, elapsedSec, heartsRemaining);
  const paceInsight = analyzePaceInsight(foxTimestamps, elapsedSec);
  const todayIdx = new Date().getDay();
  const streakCount = Math.max(1, dailyStreak);
  const isFlawless = heartsRemaining === 3;
  const headline = isFlawless
    ? 'Surgical'
    : puzzle.mode === 'daily' ||
        puzzle.difficulty === 'hard' ||
        puzzle.difficulty === 'expert' ||
        puzzle.difficulty === 'master' ||
        puzzle.difficulty === 'grandmaster'
      ? 'Challenge Cleared'
      : `${puzzle.title} Complete`;
  const nextButtonLabel =
    puzzle.mode === 'journey' && puzzle.levelNumber
      ? `Level ${puzzle.levelNumber + 1}`
      : 'Continue';
  const stageDotIndex =
    puzzle.mode === 'journey' && puzzle.levelNumber
      ? ((puzzle.levelNumber - 1) % 8) + 1
      : 5;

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
      {step === 'streak' ? (
        <View style={[styles.backdrop, { backgroundColor: PALETTE.bg }]}>
          <View style={styles.streakWrap}>
            <Text style={styles.streakTopLabel}>Daily Streak</Text>
            <View style={styles.streakEmblemHalo}>
              <TreatLifeIcon size={86} filled />
            </View>
            <Text style={styles.streakBigNum}>{streakCount}</Text>
            <Text style={styles.streakSubLabel}>Current Streak</Text>

            <View style={styles.weekRow}>
              {WEEK_DAYS.map((day, idx) => {
                const isDone =
                  idx === todayIdx ||
                  (idx < todayIdx && todayIdx - idx < streakCount);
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

            <Text style={styles.streakFooterNote}>
              Return tomorrow. Keep your streak!
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                { borderRadius: 999 },
                pressed && styles.pressed,
              ]}
              onPress={() => setStep('highlight')}
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      ) : step === 'highlight' ? (
        <Pressable
          style={[styles.backdrop, { backgroundColor: 'rgba(16,12,10,0.8)' }]}
          onPress={() => setStep('cleared')}
        >
          <View style={styles.highlightWrap}>
            <Text style={styles.victoryTitleGold}>Highlight!</Text>

            <View style={styles.caramelCard}>
              <Text style={styles.caramelHeadTitle}>Foxes Placed</Text>
              <Text style={styles.caramelHeadTime}>
                ⏱️ {formatDuration(elapsedSec)}
              </Text>

              <View style={styles.espressoGridBox}>
                <FoxPaceChart
                  timestamps={foxTimestamps}
                  totalSec={elapsedSec}
                  boardSize={puzzle.size}
                />
              </View>

              <View style={styles.caramelFooter}>
                <FoxIcon size={40} winking />
                <Text style={styles.caramelFooterText}>{paceInsight}</Text>
              </View>
            </View>

            <Text style={styles.tapToContinue}>Tap to Continue</Text>
          </View>
        </Pressable>
      ) : (
        <View style={[styles.backdrop, { backgroundColor: 'rgba(16,12,10,0.86)' }]}>
          <View style={styles.clearedWrap}>
            <Text style={styles.victoryTitleGold}>{headline}</Text>

            <View style={styles.trumpetStage}>
              <View style={styles.trumpetAuraOuter} />
              <View style={styles.trumpetAuraInner} />
              <FoxFullBodyIcon size={142} happy />
              <Text style={styles.trumpetEmoji}>🎺</Text>
            </View>

            {/* +1 Puzzle Piece & +1 Fox Collectibles (matching video 01:46!) */}
            <View style={styles.rewardIconsRow}>
              <Text style={styles.rewardIconText}>🧩 +1</Text>
              <Text style={styles.rewardIconText}>🦊 +1</Text>
              {earnedBonusHint && (
                <Text style={styles.rewardIconText}>💡 +1</Text>
              )}
            </View>

            {isFlawless ? (
              <Text style={styles.surgicalSubtitle}>
                Precision logic with{'\n'}absolutely zero mistakes!
              </Text>
            ) : (
              <Text style={styles.clearedTimeText}>
                Time{' '}
                <Text style={{ color: '#FDE047' }}>
                  {formatDuration(elapsedSec)}
                </Text>
                {isNewBest ? '  🏆 Best!' : ''}
              </Text>
            )}

            <Text style={styles.clearedBeatText}>
              Beat <Text style={styles.clearedBeatGreen}>{beatPct}%</Text> of
              players • ⭐ {score > 0 ? score : puzzle.size * 1000}
            </Text>

            {newAchievements.length > 0 && (
              <View style={styles.clearedBadgesRow}>
                {newAchievements.map((a) => (
                  <View key={a.id} style={styles.clearedPillGreen}>
                    <Text style={styles.clearedPillGreenText}>
                      {a.emoji} {a.title}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                { borderRadius: 999 },
                pressed && styles.pressed,
              ]}
              onPress={onNext}
            >
              <Text style={styles.primaryBtnText}>{nextButtonLabel}</Text>
            </Pressable>

            {/* 8-Dot Golden Stage Progress Bar to Reward Chest (matching video 01:46!) */}
            <View style={styles.stageDotsRow}>
              {Array.from({ length: 8 }, (_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.stageDot,
                    idx < stageDotIndex && styles.stageDotFilled,
                  ]}
                />
              ))}
              <Text style={styles.stageRewardIcon}>🎁</Text>
            </View>

            <View style={styles.bottomRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.halfBtn,
                  styles.darkSubBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleShare}
              >
                <Text style={styles.darkSubBtnText}>
                  {copied ? '✓ Copied!' : '📤 Share Result'}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.halfBtn,
                  styles.darkSubBtn,
                  pressed && styles.pressed,
                ]}
                onPress={onHome}
              >
                <Text style={styles.darkSubBtnText}>Home</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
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
    fontSize: 11,
    fontWeight: '800',
    color: '#FDE68A',
  },
  weekRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  weekDayCol: {
    alignItems: 'center',
    gap: 5,
  },
  weekDayLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: PALETTE.inkMuted,
  },
  weekDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EAE0D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotDone: {
    backgroundColor: '#F5A623',
  },
  weekDotToday: {
    borderWidth: 2.5,
    borderColor: '#FDE047',
  },
  weekDotIcon: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  streakWrap: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  streakTopLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: PALETTE.inkSoft,
    marginBottom: 18,
  },
  streakEmblemHalo: {
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  streakBigNum: {
    fontSize: 54,
    fontWeight: '900',
    color: '#E67E17',
    lineHeight: 58,
  },
  streakSubLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: PALETTE.inkSoft,
    marginBottom: 24,
  },
  streakFooterNote: {
    fontSize: 13.5,
    fontWeight: '700',
    color: PALETTE.inkMuted,
    marginBottom: 22,
  },
  highlightWrap: {
    width: '100%',
    maxWidth: 346,
    alignItems: 'center',
  },
  victoryTitleGold: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FDE047',
    textShadowColor: '#B45309',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    marginBottom: 14,
    textAlign: 'center',
  },
  caramelCard: {
    width: '100%',
    backgroundColor: '#C4731E',
    borderColor: '#F7C167',
    borderWidth: 3,
    borderRadius: 26,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 14,
  },
  caramelHeadTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  caramelHeadTime: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FEF3C7',
    marginTop: 2,
    marginBottom: 10,
  },
  espressoGridBox: {
    width: '92%',
    backgroundColor: '#7C4310',
    borderColor: '#9A5518',
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  caramelFooter: {
    width: '100%',
    backgroundColor: '#6B380C',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  caramelFooterText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FEF3C7',
    lineHeight: 19,
  },
  tapToContinue: {
    marginTop: 18,
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.86)',
  },
  clearedWrap: {
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  trumpetStage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    position: 'relative',
  },
  trumpetAuraOuter: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: 'rgba(253, 224, 71, 0.14)',
  },
  trumpetAuraInner: {
    position: 'absolute',
    width: 138,
    height: 138,
    borderRadius: 69,
    backgroundColor: 'rgba(254, 240, 138, 0.24)',
  },
  trumpetEmoji: {
    fontSize: 44,
    marginLeft: -16,
    marginTop: -12,
  },
  rewardIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 2,
    marginBottom: 8,
  },
  rewardIconText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FEF3C7',
  },
  surgicalSubtitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 6,
  },
  clearedTimeText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 6,
  },
  clearedBeatText: {
    fontSize: 15,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.88)',
    marginTop: 4,
    marginBottom: 16,
  },
  clearedBeatGreen: {
    color: '#4ADE80',
    fontWeight: '900',
  },
  stageDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 14,
    marginBottom: 6,
  },
  stageDot: {
    width: 15,
    height: 11,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  stageDotFilled: {
    backgroundColor: '#F59E0B',
  },
  stageRewardIcon: {
    fontSize: 22,
    marginLeft: 4,
  },
  clearedBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  clearedPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  clearedPillText: {
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '800',
  },
  clearedPillGreen: {
    backgroundColor: 'rgba(74,222,128,0.22)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  clearedPillGreenText: {
    color: '#86EFAC',
    fontSize: 12,
    fontWeight: '800',
  },
  darkSubBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
  },
  darkSubBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
