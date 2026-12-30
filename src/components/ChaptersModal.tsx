import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLevelSpec } from '../engine/levels';
import { formatDuration, PlayerProgress } from '../storage/progress';
import { AppTheme } from '../theme/themes';
import { FoxIcon } from './Icons';

type ChaptersModalProps = {
  visible: boolean;
  theme: AppTheme;
  progress: PlayerProgress;
  onSelectLevel: (levelNumber: number) => void;
  onClose: () => void;
};

type ChapterDef = {
  number: number;
  name: string;
  emoji: string;
  gridLabel: string;
  start: number;
  end: number;
};

const CHAPTERS: readonly ChapterDef[] = [
  { number: 1, name: 'Maple Grove', emoji: '🍁', gridLabel: '5×5 Novice', start: 1, end: 3 },
  { number: 2, name: 'Bamboo Trail', emoji: '🎋', gridLabel: '6×6 Wanderer', start: 4, end: 7 },
  { number: 3, name: 'Misty Shrine', emoji: '⛩️', gridLabel: '7×7 Tracker', start: 8, end: 14 },
  { number: 4, name: 'Kitsune Woods', emoji: '🦊', gridLabel: '8×8 Kitsune', start: 15, end: 24 },
  { number: 5, name: 'Shogun Pagoda', emoji: '🏯', gridLabel: '9×9 Shogun', start: 25, end: 39 },
  { number: 6, name: 'Zen Summit', emoji: '🏔️', gridLabel: '8×8–10×10 Master', start: 40, end: 60 },
];

export const ChaptersModal: React.FC<ChaptersModalProps> = ({
  visible,
  theme,
  progress,
  onSelectLevel,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <FoxIcon size={34} skin={progress.settings.foxSkin} />
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: theme.ink }]}>
                Journey Chapters
              </Text>
              <Text style={[styles.sub, { color: theme.inkMuted }]}>
                Replay any unlocked level to beat your best time
              </Text>
            </View>
            <Pressable
              style={[styles.closeCircle, { backgroundColor: theme.bg }]}
              onPress={onClose}
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            {CHAPTERS.map((ch) => {
              const levels = Array.from(
                { length: ch.end - ch.start + 1 },
                (_, i) => ch.start + i
              );
              const clearedInChapter = levels.filter(
                (lv) => lv < progress.currentLevel || Boolean(progress.levelRecords[lv])
              ).length;

              return (
                <View
                  key={ch.number}
                  style={[styles.chapterCard, { backgroundColor: theme.bg }]}
                >
                  <View style={styles.chapterHeader}>
                    <Text style={styles.chapterEmoji}>{ch.emoji}</Text>
                    <View style={styles.chapterMeta}>
                      <Text style={[styles.chapterName, { color: theme.ink }]}>
                        Ch.{ch.number}: {ch.name}
                      </Text>
                      <Text style={[styles.chapterSub, { color: theme.inkMuted }]}>
                        {ch.gridLabel} • {clearedInChapter}/{levels.length} cleared
                      </Text>
                    </View>
                  </View>

                  <View style={styles.levelsGrid}>
                    {levels.map((lvl) => {
                      const unlocked = lvl <= progress.currentLevel;
                      const isCurrent = lvl === progress.currentLevel;
                      const rec = progress.levelRecords[lvl];
                      const cleared = lvl < progress.currentLevel || Boolean(rec);
                      const spec = getLevelSpec(lvl);

                      return (
                        <Pressable
                          key={lvl}
                          disabled={!unlocked}
                          onPress={() => {
                            onClose();
                            onSelectLevel(lvl);
                          }}
                          style={[
                            styles.lvlTile,
                            {
                              backgroundColor: isCurrent
                                ? theme.foxOrange
                                : cleared
                                  ? theme.greenSoft
                                  : theme.surface,
                              borderColor: isCurrent
                                ? theme.foxOrange
                                : theme.border,
                              opacity: unlocked ? 1 : 0.42,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.lvlNum,
                              {
                                color: isCurrent
                                  ? '#FFFFFF'
                                  : cleared
                                    ? theme.greenAccent
                                    : theme.ink,
                              },
                            ]}
                          >
                            {unlocked ? lvl : '🔒'}
                          </Text>
                          {rec ? (
                            <Text style={[styles.lvlTime, { color: theme.inkSoft }]}>
                              {formatDuration(rec.timeSec)}
                            </Text>
                          ) : spec.hasMystery && unlocked ? (
                            <Text
                              style={[
                                styles.lvlTag,
                                { color: isCurrent ? '#FFF' : theme.indigo },
                              ]}
                            >
                              ? Fog
                            </Text>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 20, 16, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '88%',
    borderRadius: 28,
    padding: 20,
    shadowColor: '#2B211C',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.24,
    shadowRadius: 28,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 19.5,
    fontWeight: '900',
  },
  sub: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scroll: {
    flexGrow: 0,
  },
  chapterCard: {
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },
  chapterEmoji: {
    fontSize: 22,
  },
  chapterMeta: {
    flex: 1,
  },
  chapterName: {
    fontSize: 14,
    fontWeight: '900',
  },
  chapterSub: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  levelsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  lvlTile: {
    width: '18%',
    minWidth: 48,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lvlNum: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  lvlTime: {
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 1,
  },
  lvlTag: {
    fontSize: 9,
    fontWeight: '800',
    marginTop: 1,
  },
});
