import React, { useState } from 'react';
import { Modal, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { AchievementDef } from '../engine/achievements';
import { PuzzleData } from '../engine/types';
import { formatDuration } from '../storage/progress';
import { PALETTE } from '../theme/palette';
import { buildShareText } from '../utils/shareCard';
import { FoxIcon, HeartIcon, LightbulbIcon, TrophyIcon } from './Icons';

type VictoryModalProps = {
  visible: boolean;
  puzzle: PuzzleData;
  elapsedSec: number;
  heartsRemaining: number;
  dailyStreak: number;
  hintsUsed: number;
  isNewBest: boolean;
  earnedBonusHint: boolean;
  newAchievements: AchievementDef[];
  onNext: () => void;
  onHome: () => void;
};

export const VictoryModal: React.FC<VictoryModalProps> = ({
  visible,
  puzzle,
  elapsedSec,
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
        <View style={styles.card}>
          <View style={styles.foxHalo}>
            <FoxIcon size={72} golden />
          </View>

          <Text style={styles.eyebrow}>
            {isPerfect ? 'FLAWLESS CLEAR!' : 'WELL SOLVED!'}
          </Text>
          <Text style={styles.title}>{puzzle.title} Complete</Text>
          <Text style={styles.subtitle}>{puzzle.subtitle}</Text>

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
              <Text style={styles.statLabel}>HEARTS</Text>
              <View style={styles.heartsInline}>
                {[0, 1, 2].map((i) => (
                  <HeartIcon key={i} size={19} filled={i < heartsRemaining} />
                ))}
              </View>
              <Text style={styles.heartsNote}>
                {isPerfect ? 'Perfect!' : `${heartsRemaining}/3 Left`}
              </Text>
            </View>
          </View>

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
              <LightbulbIcon size={20} />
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
});
