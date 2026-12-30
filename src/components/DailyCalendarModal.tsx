import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ACHIEVEMENTS } from '../engine/achievements';
import { formatDateKey } from '../engine/levels';
import { Difficulty, DIFFICULTY_META } from '../engine/types';
import { formatDuration, PlayerProgress } from '../storage/progress';
import { AppTheme } from '../theme/themes';
import { FlameIcon, FoxIcon, TrophyIcon } from './Icons';

export type SanctuaryTab = 'calendar' | 'stats' | 'badges';

type DailyCalendarModalProps = {
  visible: boolean;
  initialTab?: SanctuaryTab;
  theme: AppTheme;
  progress: PlayerProgress;
  onSelectDate: (dateKey: string) => void;
  onClose: () => void;
};

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DIFF_LIST: Difficulty[] = [
  'easy',
  'medium',
  'hard',
  'expert',
  'master',
  'grandmaster',
];

export const DailyCalendarModal: React.FC<DailyCalendarModalProps> = ({
  visible,
  initialTab = 'calendar',
  theme,
  progress,
  onSelectDate,
  onClose,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = formatDateKey(today);

  const [tab, setTab] = useState<SanctuaryTab>(initialTab);
  React.useEffect(() => {
    if (visible) setTab(initialTab);
  }, [visible, initialTab]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0..11

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();

  const solvedInMonth = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const k = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (progress.dailyRecords[k]) count++;
    }
    return count;
  }, [daysInMonth, progress.dailyRecords, viewMonth, viewYear]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const flawlessRate =
    progress.totalSolved > 0
      ? Math.round((progress.flawlessSolved / progress.totalSolved) * 100)
      : 0;
  const unlockedSet = useMemo(
    () => new Set(progress.achievements),
    [progress.achievements]
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          {/* Header */}
          <View style={styles.header}>
            <FoxIcon size={34} skin={progress.settings.foxSkin} />
            <Text style={[styles.title, { color: theme.ink }]}>
              {tab === 'calendar'
                ? 'Daily Sanctuary'
                : tab === 'stats'
                  ? 'Your Stats'
                  : `Badges (${unlockedSet.size}/${ACHIEVEMENTS.length})`}
            </Text>
            <Pressable
              style={[styles.closeCircle, { backgroundColor: theme.bg }]}
              onPress={onClose}
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          {/* Segmented Tabs */}
          <View style={[styles.tabBar, { backgroundColor: theme.bg }]}>
            {(['calendar', 'stats', 'badges'] as SanctuaryTab[]).map((tKey) => (
              <Pressable
                key={tKey}
                style={[
                  styles.tabBtn,
                  tab === tKey && { backgroundColor: theme.surface },
                ]}
                onPress={() => setTab(tKey)}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: tab === tKey ? theme.ink : theme.inkMuted },
                  ]}
                >
                  {tKey === 'calendar'
                    ? 'Calendar'
                    : tKey === 'stats'
                      ? 'Stats'
                      : 'Badges'}
                </Text>
              </Pressable>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            {tab === 'calendar' ? (
              <View>
                {/* Monthly Crown Progress */}
                <View style={[styles.crownBanner, { backgroundColor: theme.goldSoft }]}>
                  <TrophyIcon size={22} color={theme.gold} />
                  <View style={styles.crownInfo}>
                    <Text style={[styles.crownTitle, { color: theme.ink }]}>
                      Monthly Crown • {solvedInMonth}/{daysInMonth} Days
                    </Text>
                    <View style={[styles.barTrack, { backgroundColor: theme.border }]}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            backgroundColor: theme.gold,
                            width: `${Math.min(100, Math.round((solvedInMonth / daysInMonth) * 100))}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>

                {/* Month Navigation */}
                <View style={styles.monthNav}>
                  <Pressable
                    style={[styles.navArrow, { backgroundColor: theme.bg }]}
                    onPress={goPrevMonth}
                  >
                    <Text style={[styles.navArrowText, { color: theme.ink }]}>‹</Text>
                  </Pressable>
                  <Text style={[styles.monthTitle, { color: theme.ink }]}>
                    {monthTitle}
                  </Text>
                  <Pressable
                    style={[
                      styles.navArrow,
                      { backgroundColor: theme.bg, opacity: isCurrentMonth ? 0.35 : 1 },
                    ]}
                    onPress={goNextMonth}
                    disabled={isCurrentMonth}
                  >
                    <Text style={[styles.navArrowText, { color: theme.ink }]}>›</Text>
                  </Pressable>
                </View>

                {/* Weekday Headers */}
                <View style={styles.weekRow}>
                  {WEEKDAYS.map((w, idx) => (
                    <Text
                      key={idx}
                      style={[styles.weekCell, { color: theme.inkMuted }]}
                    >
                      {w}
                    </Text>
                  ))}
                </View>

                {/* Calendar Days Grid */}
                <View style={styles.daysGrid}>
                  {Array.from({ length: firstDow }, (_, idx) => (
                    <View key={`empty-${idx}`} style={styles.dayCell} />
                  ))}
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isFuture = dateKey > todayKey;
                    const isToday = dateKey === todayKey;
                    const rec = progress.dailyRecords[dateKey];

                    return (
                      <Pressable
                        key={dateKey}
                        disabled={isFuture}
                        onPress={() => {
                          onClose();
                          onSelectDate(dateKey);
                        }}
                        style={[
                          styles.dayCell,
                          rec && { backgroundColor: theme.greenSoft },
                          isToday && !rec && {
                            backgroundColor: theme.foxOrange,
                          },
                          isToday && rec && {
                            borderWidth: 2,
                            borderColor: theme.foxOrange,
                          },
                          isFuture && { opacity: 0.3 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayNum,
                            {
                              color:
                                isToday && !rec
                                  ? '#FFFFFF'
                                  : rec
                                    ? theme.greenAccent
                                    : theme.ink,
                            },
                          ]}
                        >
                          {day}
                        </Text>
                        {rec && <Text style={styles.dayStar}>★</Text>}
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.calHint, { color: theme.inkMuted }]}>
                  Tap any past or current day to play its unique worldwide puzzle!
                </Text>
              </View>
            ) : tab === 'stats' ? (
              <View>
                {/* Overview Stat Cards */}
                <View style={styles.statsGrid}>
                  <View style={[styles.statBox, { backgroundColor: theme.bg }]}>
                    <TrophyIcon size={20} color={theme.gold} />
                    <Text style={[styles.statNum, { color: theme.ink }]}>
                      {progress.totalSolved}
                    </Text>
                    <Text style={[styles.statLbl, { color: theme.inkMuted }]}>
                      Solved
                    </Text>
                  </View>

                  <View style={[styles.statBox, { backgroundColor: theme.bg }]}>
                    <FlameIcon size={20} color={theme.foxOrange} />
                    <Text style={[styles.statNum, { color: theme.ink }]}>
                      {progress.dailyStreak}d
                    </Text>
                    <Text style={[styles.statLbl, { color: theme.inkMuted }]}>
                      Streak (Best {progress.bestStreak}d)
                    </Text>
                  </View>

                  <View style={[styles.statBox, { backgroundColor: theme.bg }]}>
                    <Text style={styles.emojiIcon}>✨</Text>
                    <Text style={[styles.statNum, { color: theme.ink }]}>
                      {flawlessRate}%
                    </Text>
                    <Text style={[styles.statLbl, { color: theme.inkMuted }]}>
                      Flawless Rate
                    </Text>
                  </View>

                  <View style={[styles.statBox, { backgroundColor: theme.bg }]}>
                    <Text style={styles.emojiIcon}>🗺️</Text>
                    <Text style={[styles.statNum, { color: theme.ink }]}>
                      Lv.{progress.currentLevel}
                    </Text>
                    <Text style={[styles.statLbl, { color: theme.inkMuted }]}>
                      Journey Progress
                    </Text>
                  </View>
                </View>

                {/* Best Times by Grid Size */}
                <Text style={[styles.subHeading, { color: theme.ink }]}>
                  Best Times by Grid Size
                </Text>
                <View style={styles.timesList}>
                  {DIFF_LIST.map((diff, idx) => {
                    const meta = DIFFICULTY_META[diff];
                    const best = progress.bestTimes[diff];
                    return (
                      <View
                        key={diff}
                        style={[styles.timeRow, { backgroundColor: theme.bg }]}
                      >
                        <View style={styles.timeLeft}>
                          <View
                            style={[
                              styles.colorDot,
                              { backgroundColor: theme.tiles[idx] },
                            ]}
                          />
                          <Text style={[styles.timeLabel, { color: theme.ink }]}>
                            {meta.size}×{meta.size} {meta.label}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.timeValue,
                            { color: best !== undefined ? theme.greenAccent : theme.inkMuted },
                          ]}
                        >
                          {best !== undefined ? formatDuration(best) : '—'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View style={styles.timesList}>
                {ACHIEVEMENTS.map((ach) => {
                  const earned = unlockedSet.has(ach.id);
                  return (
                    <View
                      key={ach.id}
                      style={[
                        styles.timeRow,
                        {
                          backgroundColor: earned ? theme.goldSoft : theme.bg,
                          opacity: earned ? 1 : 0.56,
                        },
                      ]}
                    >
                      <View style={styles.timeLeft}>
                        <Text style={{ fontSize: 22 }}>
                          {earned ? ach.emoji : '🔒'}
                        </Text>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.timeLabel, { color: theme.ink }]}>
                            {ach.title}
                          </Text>
                          <Text style={{ fontSize: 11, color: theme.inkMuted }}>
                            {ach.description}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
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
    maxWidth: 390,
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
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '900',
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
  tabBar: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  scroll: {
    flexGrow: 0,
  },
  crownBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  crownInfo: {
    flex: 1,
  },
  crownTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  barTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  navArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowText: {
    fontSize: 20,
    fontWeight: '800',
  },
  monthTitle: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekCell: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11.5,
    fontWeight: '800',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '800',
  },
  dayStar: {
    fontSize: 9,
    color: '#F6B427',
    marginTop: -2,
  },
  calHint: {
    fontSize: 11.5,
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 18,
    padding: 13,
    alignItems: 'center',
    gap: 3,
  },
  emojiIcon: {
    fontSize: 18,
  },
  statNum: {
    fontSize: 22,
    fontWeight: '900',
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  subHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },
  timesList: {
    gap: 7,
    paddingBottom: 6,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  timeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  timeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  timeValue: {
    fontSize: 13.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
