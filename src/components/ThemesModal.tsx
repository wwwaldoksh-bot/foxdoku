import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppTheme,
  FOX_SKINS,
  FoxSkinId,
  SKIN_ORDER,
  THEME_ORDER,
  THEMES,
  ThemeId,
} from '../theme/themes';
import { FoxIcon } from './Icons';

type ThemesModalProps = {
  visible: boolean;
  theme: AppTheme;
  activeThemeId: ThemeId;
  activeSkinId: FoxSkinId;
  colorBlindMode: boolean;
  totalSolved: number;
  onSelectTheme: (id: ThemeId) => void;
  onSelectSkin: (id: FoxSkinId) => void;
  onToggleColorBlind: () => void;
  onClose: () => void;
};

export const ThemesModal: React.FC<ThemesModalProps> = ({
  visible,
  theme,
  activeThemeId,
  activeSkinId,
  colorBlindMode,
  totalSolved,
  onSelectTheme,
  onSelectSkin,
  onToggleColorBlind,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <FoxIcon size={34} skin={activeSkinId} />
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: theme.ink }]}>
                Themes & Fox Skins
              </Text>
              <Text style={[styles.sub, { color: theme.inkMuted }]}>
                {totalSolved} puzzles solved • Unlock rewards by playing
              </Text>
            </View>
            <Pressable
              style={[styles.closeBtn, { backgroundColor: theme.bg }]}
              onPress={onClose}
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            {/* Seasonal Themes */}
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>
              World Themes
            </Text>
            <View style={styles.themeGrid}>
              {THEME_ORDER.map((id) => {
                const t = THEMES[id];
                const unlocked = totalSolved >= t.unlockSolved;
                const selected = id === activeThemeId;
                return (
                  <Pressable
                    key={id}
                    disabled={!unlocked}
                    onPress={() => onSelectTheme(id)}
                    style={[
                      styles.themeCard,
                      {
                        backgroundColor: t.bg,
                        borderColor: selected ? theme.foxOrange : theme.border,
                        borderWidth: selected ? 2.5 : 1.5,
                        opacity: unlocked ? 1 : 0.62,
                      },
                    ]}
                  >
                    <View style={styles.themeTop}>
                      <Text style={styles.emoji}>{t.emoji}</Text>
                      {selected ? (
                        <View
                          style={[
                            styles.badge,
                            { backgroundColor: theme.foxOrange },
                          ]}
                        >
                          <Text style={styles.badgeText}>ACTIVE</Text>
                        </View>
                      ) : !unlocked ? (
                        <View style={[styles.badge, { backgroundColor: '#5C3A28' }]}>
                          <Text style={styles.badgeText}>
                            🔒 {t.unlockSolved}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.themeName, { color: t.ink }]}>
                      {t.name}
                    </Text>
                    <View style={styles.swatchRow}>
                      {t.tiles.slice(0, 5).map((col, idx) => (
                        <View
                          key={idx}
                          style={[styles.swatch, { backgroundColor: col }]}
                        />
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Unlockable Fox Skins */}
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>
              Fox Companions
            </Text>
            <View style={styles.skinGrid}>
              {SKIN_ORDER.map((id) => {
                const skin = FOX_SKINS[id];
                const unlocked = totalSolved >= skin.unlockSolved;
                const selected = id === activeSkinId;
                return (
                  <Pressable
                    key={id}
                    disabled={!unlocked}
                    onPress={() => onSelectSkin(id)}
                    style={[
                      styles.skinCard,
                      {
                        backgroundColor: theme.bg,
                        borderColor: selected ? theme.foxOrange : theme.border,
                        borderWidth: selected ? 2.5 : 1,
                        opacity: unlocked ? 1 : 0.58,
                      },
                    ]}
                  >
                    <FoxIcon size={46} skin={id} />
                    <Text style={[styles.skinName, { color: theme.ink }]}>
                      {skin.name}
                    </Text>
                    <Text
                      style={[
                        styles.skinStatus,
                        { color: selected ? theme.foxOrange : theme.inkMuted },
                      ]}
                    >
                      {selected
                        ? 'Equipped'
                        : unlocked
                          ? 'Unlocked'
                          : `🔒 Solve ${skin.unlockSolved}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Accessibility: Color-Blind Pattern Mode */}
            <Pressable
              style={[styles.cbRow, { backgroundColor: theme.bg }]}
              onPress={onToggleColorBlind}
            >
              <View style={styles.cbLeft}>
                <Text style={[styles.cbTitle, { color: theme.ink }]}>
                  Color-Blind Symbols (● ▲ ■ ★)
                </Text>
                <Text style={[styles.cbSub, { color: theme.inkMuted }]}>
                  Adds subtle shape markers to every color territory
                </Text>
              </View>
              <View
                style={[
                  styles.toggle,
                  {
                    backgroundColor: colorBlindMode
                      ? theme.greenAccent
                      : '#CFC3B8',
                  },
                ]}
              >
                <View
                  style={[styles.knob, colorBlindMode && styles.knobOn]}
                />
              </View>
            </Pressable>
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
    fontSize: 19,
    fontWeight: '900',
  },
  sub: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  closeBtn: {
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
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 4,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  themeCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 18,
    padding: 12,
  },
  themeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  emoji: {
    fontSize: 20,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  themeName: {
    fontSize: 13.5,
    fontWeight: '800',
    marginBottom: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 4,
  },
  swatch: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  skinGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  skinCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  skinName: {
    fontSize: 13,
    fontWeight: '800',
  },
  skinStatus: {
    fontSize: 11,
    fontWeight: '700',
  },
  cbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 13,
    marginBottom: 4,
  },
  cbLeft: {
    flex: 1,
    paddingRight: 10,
  },
  cbTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  cbSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  toggle: {
    width: 44,
    height: 25,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center',
  },
  knob: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  knobOn: {
    alignSelf: 'flex-end',
  },
});
